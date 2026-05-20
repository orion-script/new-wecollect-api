import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CollectionsQueryDto, ApproveCollectionsDto } from './dto/collections.dto';

@Injectable()
export class CollectionsService {
  private readonly logger = new Logger(CollectionsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getCollections(orgId: string, queryDto: CollectionsQueryDto) {
    const page = queryDto.page || 1;
    const count = queryDto.count || 10;
    const offset = (page - 1) * count;
    const entryId = queryDto.entryId || '';

    this.logger.log(`Fetching collections: orgId=${orgId}, page=${page}, count=${count}, entryId=${entryId}`);

    const collections: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        c.id, 
        c.code, 
        c.amount::double precision AS amount, 
        c.currency, 
        c.status, 
        c.payer_name AS "payerName",
        c.payer_phone AS "payerPhone", 
        c.payer_email AS "payerEmail", 
        c.description,
        c.receipt_number AS "receiptNumber", 
        c.receipt_photo AS "receiptPhoto",
        c.collected_at AS "collectedAt", 
        c.created_at AS "createdAt",
        c.entry_id AS "entryId",
        (a.first_name || ' ' || a.last_name) AS "agentName"
      FROM api.collections c
      JOIN api.field_agents a ON c.field_agent_id = a.id
      WHERE a.deleted_at IS NULL AND c.deleted_at IS NULL
        AND a.organization_id::text = $1
        AND ($2 = '' OR c.entry_id::text = $2)
      ORDER BY c.created_at DESC
      LIMIT $3 OFFSET $4;
    `, orgId, entryId, count, offset);

    const totalResult: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.collections c
      JOIN api.field_agents a ON c.field_agent_id = a.id
      WHERE a.deleted_at IS NULL AND c.deleted_at IS NULL
        AND a.organization_id::text = $1
        AND ($2 = '' OR c.entry_id::text = $2);
    `, orgId, entryId);

    const total = totalResult[0]?.count ?? 0;

    return {
      collections,
      count: total,
    };
  }

  async getCollectionById(orgId: string, id: string) {
    this.logger.log(`Fetching single collection: id=${id}, orgId=${orgId}`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        c.id, 
        c.code, 
        c.amount::double precision AS amount, 
        c.currency, 
        c.status, 
        c.payer_name AS "payerName",
        c.payer_phone AS "payerPhone", 
        c.payer_email AS "payerEmail", 
        c.description,
        c.receipt_number AS "receiptNumber", 
        c.receipt_photo AS "receiptPhoto",
        c.collected_at AS "collectedAt", 
        c.created_at AS "createdAt",
        c.entry_id AS "entryId",
        (a.first_name || ' ' || a.last_name) AS "agentName"
      FROM api.collections c
      JOIN api.field_agents a ON c.field_agent_id = a.id
      WHERE c.id::text = $1 AND a.organization_id::text = $2 AND c.deleted_at IS NULL
      LIMIT 1;
    `, id, orgId);

    if (!result || result.length === 0) {
      throw new NotFoundException(`Collection with ID ${id} not found`);
    }

    return result[0];
  }

  async approveCollections(orgId: string, userId: string, dto: ApproveCollectionsDto) {
    this.logger.log(`Bulk collection status update: status=${dto.status}, count=${dto.collections.length}`);

    if (dto.collections.length === 0) {
      return { success: true, count: 0 };
    }

    // Dynamic placeholders mapping ($3, $4, ...)
    const placeholders = dto.collections.map((_, idx) => `$${idx + 4}`).join(', ');

    const countResult: any = await this.prisma.$queryRawUnsafe(`
      UPDATE api.collections
      SET status = $1, confirmed_at = NOW(), confirmed_by = $2::uuid, updated_at = NOW()
      WHERE id::text IN (${placeholders})
        AND field_agent_id IN (SELECT id FROM api.field_agents WHERE organization_id::text = $3)
      RETURNING id;
    `, dto.status, userId, orgId, ...dto.collections);

    return {
      success: true,
      count: countResult.length || 0,
    };
  }
}
