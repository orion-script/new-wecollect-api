import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FormsQueryDto, FormEntriesQueryDto, CreateFormDto, UpdateFormDto, AssignFormsDto, FormFieldsDto } from './dto/forms.dto';

@Injectable()
export class FormsService {
  private readonly logger = new Logger(FormsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getForms(orgId: string, queryDto: FormsQueryDto) {
    const searchTerm = queryDto.query ? `%${queryDto.query}%` : '%';
    const page = queryDto.page || 1;
    const count = queryDto.count || 10;
    const offset = (page - 1) * count;

    this.logger.log(`Fetching forms: orgId=${orgId}, page=${page}, count=${count}, searchTerm="${searchTerm}"`);

    const forms: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        name, 
        status, 
        requires_location AS "isLocationBased", 
        address, 
        created_at AS "createdAt", 
        updated_at AS "updatedAt"
      FROM api.forms
      WHERE deleted_at IS NULL 
        AND organization_id::text = $1
        AND (name ILIKE $2 OR description ILIKE $2)
      ORDER BY created_at DESC
      LIMIT $3 OFFSET $4;
    `, orgId, searchTerm, count, offset);

    const totalCountResult: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.forms
      WHERE deleted_at IS NULL 
        AND organization_id::text = $1
        AND (name ILIKE $2 OR description ILIKE $2);
    `, orgId, searchTerm);

    const totalCount = totalCountResult[0]?.count ?? 0;

    return {
      forms,
      count: totalCount,
    };
  }

  async getFormsCount(orgId: string, status?: string) {
    const filterStatus = status || '';
    this.logger.log(`Fetching forms count: orgId=${orgId}, status=${filterStatus}`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.forms
      WHERE deleted_at IS NULL 
        AND organization_id::text = $1
        AND ($2 = '' OR status = $2);
    `, orgId, filterStatus);

    return result[0]?.count ?? 0;
  }

  async getFormById(orgId: string, id: string) {
    this.logger.log(`Fetching form: id=${id}, orgId=${orgId}`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        code, 
        name, 
        description, 
        instructions, 
        type, 
        status, 
        version, 
        icon, 
        color, 
        address,
        requires_location AS "requiresLocation", 
        requires_photo AS "requiresPhoto",
        requires_signature AS "requiresSignature", 
        allow_offline AS "allowOffline",
        allow_multiple AS "allowMultiple", 
        settings, 
        metadata,
        created_at AS "createdAt", 
        updated_at AS "updatedAt"
      FROM api.forms
      WHERE id::text = $1 AND organization_id::text = $2 AND deleted_at IS NULL
      LIMIT 1;
    `, id, orgId);

    if (!result || result.length === 0) {
      throw new NotFoundException(`Form with ID ${id} not found`);
    }

    return result[0];
  }

  async createForm(orgId: string, dto: CreateFormDto) {
    this.logger.log(`Creating form: name=${dto.name}, orgId=${orgId}`);

    const code = `FORM-${Math.floor(1000 + Math.random() * 9000)}`;
    const description = dto.description || '';
    const instructions = dto.instructions || '';
    const address = dto.address || '';
    const reqLoc = dto.requiresLocation ?? false;
    const reqPhoto = dto.requiresPhoto ?? false;
    const reqSig = dto.requiresSignature ?? false;
    const offline = dto.allowOffline ?? true;
    const multiple = dto.allowMultiple ?? true;

    const result: any = await this.prisma.$queryRawUnsafe(`
      INSERT INTO api.forms (
        id, 
        organization_id, 
        code, 
        name, 
        description, 
        instructions, 
        type, 
        status, 
        version, 
        icon, 
        color, 
        address, 
        requires_location, 
        requires_photo, 
        requires_signature, 
        allow_offline, 
        allow_multiple, 
        created_at, 
        updated_at
      ) VALUES (
        uuid_generate_v4(), 
        $1::uuid, 
        $2, 
        $3, 
        $4, 
        $5, 
        'survey', 
        'draft', 
        1, 
        'document', 
        '#3B82F6', 
        $6, 
        $7, 
        $8, 
        $9, 
        $10, 
        $11, 
        NOW(), 
        NOW()
      ) 
      RETURNING 
        id, 
        code, 
        name, 
        description, 
        status, 
        created_at AS "createdAt";
    `, orgId, code, dto.name, description, instructions, address, reqLoc, reqPhoto, reqSig, offline, multiple);

    return result[0];
  }

  async updateForm(orgId: string, id: string, dto: UpdateFormDto) {
    this.logger.log(`Updating form: id=${id}, orgId=${orgId}`);

    // Fetch form first to verify existence
    await this.getFormById(orgId, id);

    const result: any = await this.prisma.$queryRawUnsafe(`
      UPDATE api.forms
      SET 
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        instructions = COALESCE($3, instructions),
        address = COALESCE($4, address),
        requires_location = COALESCE($5, requires_location),
        requires_photo = COALESCE($6, requires_photo),
        requires_signature = COALESCE($7, requires_signature),
        allow_offline = COALESCE($8, allow_offline),
        allow_multiple = COALESCE($9, allow_multiple),
        updated_at = NOW()
      WHERE id::text = $10 AND organization_id::text = $11 AND deleted_at IS NULL
      RETURNING id;
    `, 
      dto.name ?? null, 
      dto.description ?? null, 
      dto.instructions ?? null, 
      dto.address ?? null, 
      dto.requiresLocation ?? null, 
      dto.requiresPhoto ?? null, 
      dto.requiresSignature ?? null, 
      dto.allowOffline ?? null, 
      dto.allowMultiple ?? null, 
      id, 
      orgId
    );

    return result[0];
  }

  async deleteForm(orgId: string, id: string) {
    this.logger.log(`Soft deleting form: id=${id}, orgId=${orgId}`);

    // Verify existence
    await this.getFormById(orgId, id);

    await this.prisma.$queryRawUnsafe(`
      UPDATE api.forms
      SET deleted_at = NOW(), status = 'archived', updated_at = NOW()
      WHERE id::text = $1 AND organization_id::text = $2;
    `, id, orgId);

    return {
      success: true,
      message: 'Form project successfully deleted and archived',
      id,
    };
  }

  async assignForms(orgId: string, dto: AssignFormsDto) {
    this.logger.log(`Assigning forms: count=${dto.forms.length}, agent=${dto.fieldAgentId}`);

    for (const formId of dto.forms) {
      // 1. Verify organization owns form
      const formCheck: any[] = await this.prisma.$queryRawUnsafe(`
        SELECT id FROM api.forms WHERE id::text = $1 AND organization_id::text = $2 AND deleted_at IS NULL;
      `, formId, orgId);
      if (formCheck.length === 0) continue;

      // 2. Check if pairing exists
      const existing: any[] = await this.prisma.$queryRawUnsafe(`
        SELECT id FROM api.field_agent_form_pairings
        WHERE field_agent_id::text = $1 AND form_id::text = $2;
      `, dto.fieldAgentId, formId);

      if (existing.length === 0) {
        await this.prisma.$queryRawUnsafe(`
          INSERT INTO api.field_agent_form_pairings (id, field_agent_id, form_id, status, created_at, updated_at)
          VALUES (uuid_generate_v4(), $1::uuid, $2::uuid, 'assigned', NOW(), NOW());
        `, dto.fieldAgentId, formId);
      } else {
        await this.prisma.$queryRawUnsafe(`
          UPDATE api.field_agent_form_pairings
          SET status = 'assigned', updated_at = NOW()
          WHERE field_agent_id::text = $1 AND form_id::text = $2;
        `, dto.fieldAgentId, formId);
      }
    }

    return { success: true, message: 'Forms assigned successfully' };
  }

  async unassignForms(orgId: string, dto: AssignFormsDto) {
    this.logger.log(`Unassigning forms: count=${dto.forms.length}, agent=${dto.fieldAgentId}`);

    for (const formId of dto.forms) {
      await this.prisma.$queryRawUnsafe(`
        UPDATE api.field_agent_form_pairings
        SET status = 'unassigned', updated_at = NOW()
        WHERE field_agent_id::text = $1 AND form_id::text = $2;
      `, dto.fieldAgentId, formId);
    }

    return { success: true, message: 'Forms unassigned successfully' };
  }

  async addFieldsToForm(orgId: string, formId: string, dto: FormFieldsDto) {
    this.logger.log(`Adding fields to form: formId=${formId}, fieldsCount=${dto.fields.length}`);

    // Verify ownership
    await this.getFormById(orgId, formId);

    let sortOrder = 0;
    for (const field of dto.fields) {
      sortOrder++;
      const fieldId = field.id || null;
      const placeholder = field.placeholder || '';
      const description = field.description || '';
      
      if (fieldId) {
        // Update existing field
        await this.prisma.$queryRawUnsafe(`
          UPDATE api.form_fields
          SET 
            label = $1, 
            name = $2, 
            type = $3, 
            is_required = $4, 
            sort_order = $5,
            placeholder = $6,
            description = $7,
            updated_at = NOW()
          WHERE id::text = $8 AND form_id::text = $9;
        `, field.label || '', field.name || '', field.type || 'text', !!field.isRequired, sortOrder, placeholder, description, fieldId, formId);
      } else {
        // Insert new field
        await this.prisma.$queryRawUnsafe(`
          INSERT INTO api.form_fields (
            id, 
            form_id, 
            name, 
            label, 
            type, 
            sort_order, 
            is_required, 
            placeholder,
            description,
            created_at, 
            updated_at
          ) VALUES (
            uuid_generate_v4(), 
            $1::uuid, 
            $2, 
            $3, 
            $4, 
            $5, 
            $6, 
            $7,
            $8,
            NOW(), 
            NOW()
          );
        `, formId, field.name || '', field.label || '', field.type || 'text', sortOrder, !!field.isRequired, placeholder, description);
      }
    }

    return { success: true, message: 'Fields added to form successfully' };
  }

  async getFormFields(orgId: string, formId: string) {
    this.logger.log(`Fetching fields of form: formId=${formId}`);

    // Verify ownership
    await this.getFormById(orgId, formId);

    const fields: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        name, 
        label, 
        description, 
        placeholder, 
        type, 
        metadata, 
        default_value AS "defaultValue",
        options, 
        validations, 
        conditions, 
        settings, 
        sort_order AS "sortOrder", 
        is_required AS "isRequired", 
        is_read_only AS "isReadOnly", 
        is_hidden AS "isHidden"
      FROM api.form_fields
      WHERE form_id::text = $1 AND deleted_at IS NULL
      ORDER BY sort_order ASC;
    `, formId);

    return fields;
  }

  async updateFormFields(orgId: string, formId: string, dto: FormFieldsDto) {
    this.logger.log(`Updating form fields: formId=${formId}, fieldsCount=${dto.fields.length}`);

    // Verify ownership
    await this.getFormById(orgId, formId);

    // Soft delete older fields not present in the new set
    const incomingIds = dto.fields.map(f => f.id).filter(Boolean);
    if (incomingIds.length > 0) {
      const placeholders = incomingIds.map((_, idx) => `$${idx + 2}`).join(', ');
      await this.prisma.$queryRawUnsafe(`
        UPDATE api.form_fields
        SET deleted_at = NOW(), updated_at = NOW()
        WHERE form_id::text = $1 AND id::text NOT IN (${placeholders});
      `, formId, ...incomingIds);
    } else {
      await this.prisma.$queryRawUnsafe(`
        UPDATE api.form_fields
        SET deleted_at = NOW(), updated_at = NOW()
        WHERE form_id::text = $1;
      `, formId);
    }

    // Now insert/update remaining ones
    await this.addFieldsToForm(orgId, formId, dto);

    return { success: true, message: 'Fields updated successfully' };
  }

  async pay(orgId: string, formId: string) {
    this.logger.log(`Processing form project payment activation: formId=${formId}, orgId=${orgId}`);

    // Verify ownership
    await this.getFormById(orgId, formId);

    await this.prisma.$queryRawUnsafe(`
      UPDATE api.forms
      SET status = 'published', updated_at = NOW()
      WHERE id::text = $1 AND organization_id::text = $2 AND deleted_at IS NULL;
    `, formId, orgId);

    return {
      success: true,
      message: 'Form payment captured. Form project is now published and active.',
      formId,
    };
  }

  async getFormEntries(formId: string, queryDto: FormEntriesQueryDto) {
    const page = queryDto.page || 1;
    const count = queryDto.count || 5;
    const offset = (page - 1) * count;

    this.logger.log(`Fetching entries for form=${formId}: page=${page}, count=${count}`);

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
      WHERE e.deleted_at IS NULL
        AND ($1 = '0' OR e.form_id::text = $1)
      ORDER BY e.created_at DESC
      LIMIT $2 OFFSET $3;
    `, formId, count, offset);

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

    const totalCountResult: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.entries e
      WHERE e.deleted_at IS NULL
        AND ($1 = '0' OR e.form_id::text = $1);
    `, formId);

    const totalCount = totalCountResult[0]?.count ?? 0;

    return {
      entries: mappedEntries,
      count: totalCount,
    };
  }
}
