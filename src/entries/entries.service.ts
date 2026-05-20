import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EntriesQueryDto, ApproveEntriesDto } from './dto/entries.dto';

@Injectable()
export class EntriesService {
  private readonly logger = new Logger(EntriesService.name);

  constructor(private readonly prisma: PrismaService) {}

  private parseDateString(dateStr?: string): Date | null {
    if (!dateStr) return null;
    const ms = Number(dateStr);
    if (!Number.isNaN(ms)) {
      return new Date(ms);
    }
    const parsed = Date.parse(dateStr);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed);
    }
    return null;
  }

  async getEntries(orgId: string, queryDto: EntriesQueryDto) {
    const page = queryDto.page || 1;
    const count = queryDto.count || 10;
    const offset = (page - 1) * count;
    
    const formId = queryDto.formId;
    const search = queryDto.query ? `%${queryDto.query}%` : '';
    const fromDate = this.parseDateString(queryDto.from);
    const toDate = this.parseDateString(queryDto.to);
    const filterBy = queryDto.filterBy || '';
    const sortBy = queryDto.sortBy || 'createdAt_DESC';

    this.logger.log(`Fetching entries: orgId=${orgId}, formId=${formId}, page=${page}, count=${count}`);

    const entries: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        e.id, 
        e.code AS "entryCode", 
        (EXTRACT(EPOCH FROM e.created_at) * 1000)::bigint::text AS timestamp,
        e.status,
        f.id AS "formId",
        f.name AS "formName",
        f.address AS "formAddress",
        COALESCE((SELECT COUNT(*)::int FROM api.entry_data ed WHERE ed.entry_id = e.id), 0) AS "numberOfRecords"
      FROM api.entries e
      JOIN api.forms f ON e.form_id = f.id
      WHERE e.deleted_at IS NULL AND f.organization_id::text = $1
        AND ($2 = '0' OR e.form_id::text = $2)
        AND ($3 = '' OR e.code ILIKE $4)
        AND ($5::timestamp with time zone IS NULL OR e.created_at >= $5::timestamp with time zone)
        AND ($6::timestamp with time zone IS NULL OR e.created_at <= $6::timestamp with time zone)
        AND ($7 = '' OR e.status = $7)
      ORDER BY 
        CASE WHEN $8 = 'createdAt_ASC' THEN e.created_at END ASC,
        CASE WHEN $8 <> 'createdAt_ASC' THEN e.created_at END DESC
      LIMIT $9 OFFSET $10;
    `, orgId, formId, search ? 'search' : '', `%${search}%`, fromDate, toDate, filterBy, sortBy, count, offset);

    const mappedEntries = entries.map((entry: any) => ({
      id: entry.id,
      entryCode: entry.entryCode || `E-${entry.id.substring(0, 8).toUpperCase()}`,
      timestamp: entry.timestamp,
      status: entry.status ? entry.status.toLowerCase() : 'pending',
      numberOfRecords: entry.numberOfRecords,
      form: {
        id: entry.formId,
        name: entry.formName,
        address: entry.formAddress,
      },
    }));

    const totalResult: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.entries e
      JOIN api.forms f ON e.form_id = f.id
      WHERE e.deleted_at IS NULL AND f.organization_id::text = $1
        AND ($2 = '0' OR e.form_id::text = $2)
        AND ($3 = '' OR e.code ILIKE $4)
        AND ($5::timestamp with time zone IS NULL OR e.created_at >= $5::timestamp with time zone)
        AND ($6::timestamp with time zone IS NULL OR e.created_at <= $6::timestamp with time zone)
        AND ($7 = '' OR e.status = $7);
    `, orgId, formId, search ? 'search' : '', `%${search}%`, fromDate, toDate, filterBy);

    const total = totalResult[0]?.count ?? 0;

    return {
      entries: mappedEntries,
      count: total,
    };
  }

  async approveEntries(orgId: string, userId: string, dto: ApproveEntriesDto) {
    this.logger.log(`Bulk entries status update: status=${dto.status}, count=${dto.entries.length}`);

    if (dto.entries.length === 0) {
      return { success: true, count: 0 };
    }

    const placeholders = dto.entries.map((_, idx) => `$${idx + 4}`).join(', ');

    const countResult: any = await this.prisma.$queryRawUnsafe(`
      UPDATE api.entries
      SET status = $1, approved_at = NOW(), approved_by = $2::uuid, updated_at = NOW()
      WHERE id::text IN (${placeholders})
        AND form_id IN (SELECT id FROM api.forms WHERE organization_id::text = $3)
      RETURNING id;
    `, dto.status, userId, orgId, ...dto.entries);

    return {
      success: true,
      count: countResult.length || 0,
    };
  }
}
