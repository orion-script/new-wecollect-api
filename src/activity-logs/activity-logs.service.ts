import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ActivityLogsQueryDto, ActivityLogCountQueryDto } from './dto/activity-logs.dto';

@Injectable()
export class ActivityLogsService {
  private readonly logger = new Logger(ActivityLogsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getActivityLogs(orgId: string, queryDto: ActivityLogsQueryDto) {
    const page = queryDto.page || 1;
    const count = queryDto.count || 10;
    const offset = (page - 1) * count;
    const search = queryDto.filterBy ? `%${queryDto.filterBy}%` : '';

    this.logger.log(`Fetching activity logs: orgId=${orgId}, page=${page}, count=${count}, filter="${queryDto.filterBy}"`);

    const logs: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        action, 
        resource_type AS "resourceType", 
        resource_id AS "resourceId",
        description, 
        old_values AS "oldValues", 
        new_values AS "newValues",
        metadata, 
        ip_address AS "ipAddress", 
        user_agent AS "userAgent",
        created_at AS "createdAt"
      FROM api.activity_logs
      WHERE (organization_id::text = $1 OR organization_id IS NULL)
        AND ($2 = '' OR action ILIKE $3 OR resource_type ILIKE $3 OR description ILIKE $3)
      ORDER BY created_at DESC
      LIMIT $4 OFFSET $5;
    `, orgId, search ? 'search' : '', `%${search}%`, count, offset);

    const totalResult: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.activity_logs
      WHERE (organization_id::text = $1 OR organization_id IS NULL)
        AND ($2 = '' OR action ILIKE $3 OR resource_type ILIKE $3 OR description ILIKE $3);
    `, orgId, search ? 'search' : '', `%${search}%`);

    const total = totalResult[0]?.count ?? 0;

    return {
      logs,
      count: total,
    };
  }

  async getActivityLogCount(orgId: string, queryDto: ActivityLogCountQueryDto) {
    const category = queryDto.category || '';
    const search = queryDto.filterBy ? `%${queryDto.filterBy}%` : '';

    this.logger.log(`Fetching activity log count: orgId=${orgId}, category=${category}, filter="${queryDto.filterBy}"`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.activity_logs
      WHERE (organization_id::text = $1 OR organization_id IS NULL)
        AND ($2 = '' OR action = $2)
        AND ($3 = '' OR action ILIKE $4 OR resource_type ILIKE $4 OR description ILIKE $4);
    `, orgId, category, search ? 'search' : '', `%${search}%`);

    return result[0]?.count ?? 0;
  }
}
