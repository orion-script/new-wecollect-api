import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TemplatesQueryDto } from './dto/templates.dto';

@Injectable()
export class TemplatesService {
  private readonly logger = new Logger(TemplatesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getTemplates(queryDto: TemplatesQueryDto) {
    const page = queryDto.page || 1;
    const count = queryDto.count || 10;
    const offset = (page - 1) * count;
    const searchTerm = queryDto.query ? `%${queryDto.query}%` : '%';

    this.logger.log(`Fetching templates: page=${page}, count=${count}, search="${searchTerm}"`);

    // Fetch forms to serve as templates
    const forms: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        name, 
        description, 
        created_at AS "createdAt", 
        requires_location AS "isLocationBased",
        FALSE AS "isLocationPredefined"
      FROM api.forms
      WHERE deleted_at IS NULL
        AND (name ILIKE $1 OR description ILIKE $1)
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3;
    `, searchTerm, count, offset);

    return {
      forms,
    };
  }

  async getTemplateById(id: string) {
    this.logger.log(`Fetching template detail: id=${id}`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        name, 
        description, 
        created_at AS "createdAt", 
        requires_location AS "isLocationBased",
        FALSE AS "isLocationPredefined"
      FROM api.forms
      WHERE id::text = $1 AND deleted_at IS NULL
      LIMIT 1;
    `, id);

    if (!result || result.length === 0) {
      throw new NotFoundException(`Template with ID ${id} not found`);
    }

    return result[0];
  }

  async getTemplateFormFields(templateId: string) {
    this.logger.log(`Fetching template fields: templateId=${templateId}`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        type, 
        name AS "fieldName", 
        metadata
      FROM api.form_fields
      WHERE form_id::text = $1 AND deleted_at IS NULL
      ORDER BY sort_order ASC;
    `, templateId);

    return result;
  }
}
