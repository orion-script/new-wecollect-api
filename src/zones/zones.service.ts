import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ZonesQueryDto, CreateZoneDto } from './dto/zones.dto';

@Injectable()
export class ZonesService {
  private readonly logger = new Logger(ZonesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getZones(orgId: string, queryDto: ZonesQueryDto) {
    const parentId = queryDto.parentId || '';
    this.logger.log(`Fetching zones: orgId=${orgId}, parentId=${parentId}`);

    // Verify if parentId is a valid UUID
    const isUuid = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(parentId);

    let query = `
      SELECT 
        id, 
        name,
        parent_id AS "parentId"
      FROM api.zones
      WHERE deleted_at IS NULL AND organization_id::text = $1
    `;

    const params: any[] = [orgId];

    if (parentId !== '') {
      if (isUuid) {
        query += ` AND parent_id::text = $2`;
        params.push(parentId);
      } else {
        // Fallback: if parentId is invalid (e.g. numeric NaN/0 from frontend parse), filter where parent_id is null
        query += ` AND parent_id IS NULL`;
      }
    }

    query += ` ORDER BY name ASC;`;

    const zones = await this.prisma.$queryRawUnsafe(query, ...params);
    return zones;
  }

  async createZone(orgId: string, dto: CreateZoneDto) {
    this.logger.log(`Creating zone: name=${dto.name}, orgId=${orgId}`);

    const code = `ZONE-${Math.floor(1000 + Math.random() * 9000)}`;
    const parentIdUuid = dto.parentId && /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(dto.parentId)
      ? dto.parentId
      : null;

    if (dto.polygons && dto.polygons.length > 0) {
      // Ensure polygon is closed for PostGIS
      const points = [...dto.polygons];
      const first = points[0];
      const last = points[points.length - 1];
      if (first.latitude !== last.latitude || first.longitude !== last.longitude) {
        points.push(first);
      }

      if (points.length < 4) {
        throw new BadRequestException('A polygon must have at least 3 distinct coordinates (4 points to close)');
      }

      // Construct WKT string: POLYGON((lng lat, lng lat, ...))
      const wkt = `POLYGON((${points.map(p => `${p.longitude} ${p.latitude}`).join(', ')}))`;

      try {
        await this.prisma.$queryRawUnsafe(`
          INSERT INTO api.zones (
            id,
            organization_id,
            parent_id,
            code,
            name,
            boundary,
            center,
            is_active,
            created_at,
            updated_at
          ) VALUES (
            uuid_generate_v4(),
            $1::uuid,
            $2::uuid,
            $3,
            $4,
            ST_GeomFromText($5, 4326),
            ST_Centroid(ST_GeomFromText($5, 4326)),
            true,
            NOW(),
            NOW()
          );
        `, orgId, parentIdUuid, code, dto.name, wkt);
      } catch (error) {
        this.logger.error('Failed to create zone with PostGIS spatial geometry:', error);
        throw new BadRequestException('Invalid spatial polygon coordinates provided');
      }
    } else {
      // Insert zone without spatial boundary
      await this.prisma.$queryRawUnsafe(`
        INSERT INTO api.zones (
          id,
          organization_id,
          parent_id,
          code,
          name,
          is_active,
          created_at,
          updated_at
        ) VALUES (
          uuid_generate_v4(),
          $1::uuid,
          $2::uuid,
          $3,
          $4,
          true,
          NOW(),
          NOW()
        );
      `, orgId, parentIdUuid, code, dto.name);
    }

    return {
      message: 'Zone successfully created',
      success: true,
    };
  }
}
