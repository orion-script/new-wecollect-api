import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { FieldAgentsQueryDto, AssignedAgentsQueryDto, NotAssignedAgentsQueryDto, CreateFieldAgentDto } from './dto/field-agent.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class FieldAgentService {
  private readonly logger = new Logger(FieldAgentService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getAgentCount(): Promise<number[]> {
    this.logger.log('Fetching field agent active vs inactive counts');

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        SUM(CASE WHEN is_active = true THEN 1 ELSE 0 END)::int AS active,
        SUM(CASE WHEN is_active = false THEN 1 ELSE 0 END)::int AS inactive
      FROM api.field_agents
      WHERE deleted_at IS NULL;
    `);

    const active = result[0]?.active ?? 0;
    const inactive = result[0]?.inactive ?? 0;

    return [active, inactive];
  }

  async getFieldAgents(orgId: string, queryDto: FieldAgentsQueryDto) {
    const page = queryDto.page || 1;
    const count = queryDto.count || 10;
    const offset = (page - 1) * count;
    
    const formId = queryDto.formId || '';
    const status = queryDto.status || 'all';

    this.logger.log(`Fetching agents list: orgId=${orgId}, page=${page}, count=${count}, formId=${formId}, status=${status}`);

    let isActiveFilter = '';
    let isActiveVal = false;
    if (status === 'active') {
      isActiveFilter = 'active';
      isActiveVal = true;
    } else if (status === 'inactive') {
      isActiveFilter = 'inactive';
      isActiveVal = false;
    }

    const agents: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        code, 
        first_name AS "firstName", 
        last_name AS "lastName",
        email, 
        phone, 
        avatar, 
        address, 
        status, 
        is_active AS "isActive",
        is_verified AS "isVerified", 
        last_login_at AS "lastLoginAt",
        created_at AS "createdAt"
      FROM api.field_agents
      WHERE deleted_at IS NULL AND organization_id::text = $1
        AND ($2 = '' OR is_active = $3)
        AND ($4 = '' OR id IN (SELECT field_agent_id FROM api.field_agent_form_pairings WHERE form_id::text = $4))
      ORDER BY created_at DESC
      LIMIT $5 OFFSET $6;
    `, orgId, isActiveFilter, isActiveVal, formId, count, offset);

    const totalResult: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.field_agents
      WHERE deleted_at IS NULL AND organization_id::text = $1
        AND ($2 = '' OR is_active = $3)
        AND ($4 = '' OR id IN (SELECT field_agent_id FROM api.field_agent_form_pairings WHERE form_id::text = $4));
    `, orgId, isActiveFilter, isActiveVal, formId);

    const total = totalResult[0]?.count ?? 0;

    return {
      agents,
      count: total,
    };
  }

  async getFieldAgentById(orgId: string, id: string) {
    this.logger.log(`Fetching field agent by ID: id=${id}, orgId=${orgId}`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        id, 
        code, 
        first_name AS "firstName", 
        last_name AS "lastName",
        email, 
        phone, 
        avatar, 
        address, 
        status, 
        is_active AS "isActive",
        is_verified AS "isVerified", 
        last_login_at AS "lastLoginAt",
        created_at AS "createdAt"
      FROM api.field_agents
      WHERE id::text = $1 AND organization_id::text = $2 AND deleted_at IS NULL
      LIMIT 1;
    `, id, orgId);

    if (!result || result.length === 0) {
      throw new NotFoundException(`Field agent with ID ${id} not found`);
    }

    return result[0];
  }

  async getFieldAgentsAssigned(orgId: string, queryDto: AssignedAgentsQueryDto) {
    const formId = queryDto.formId;
    const assignedStatus = queryDto.assignedStatus || '';

    this.logger.log(`Fetching assigned agents: formId=${formId}, orgId=${orgId}`);

    const agents: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        a.id, 
        a.code, 
        a.first_name AS "firstName", 
        a.last_name AS "lastName",
        a.email, 
        a.phone, 
        a.avatar, 
        a.is_active AS "isActive",
        p.status AS "assignedStatus"
      FROM api.field_agents a
      JOIN api.field_agent_form_pairings p ON a.id = p.field_agent_id
      WHERE p.form_id::text = $1 AND a.organization_id::text = $2 AND a.deleted_at IS NULL
        AND ($3 = '' OR p.status = $3)
      ORDER BY a.created_at DESC;
    `, formId, orgId, assignedStatus);

    return agents;
  }

  async getFieldAgentsNotAssigned(orgId: string, queryDto: NotAssignedAgentsQueryDto) {
    const formId = queryDto.formId;

    this.logger.log(`Fetching agents not assigned to form: formId=${formId}, orgId=${orgId}`);

    const agents: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        a.id, 
        a.code, 
        a.first_name AS "firstName", 
        a.last_name AS "lastName",
        a.email, 
        a.phone, 
        a.avatar, 
        a.is_active AS "isActive"
      FROM api.field_agents a
      WHERE a.organization_id::text = $1 AND a.deleted_at IS NULL
        AND a.id NOT IN (
          SELECT field_agent_id 
          FROM api.field_agent_form_pairings 
          WHERE form_id::text = $2
        )
      ORDER BY a.created_at DESC;
    `, orgId, formId);

    return agents;
  }

  async createFieldAgent(orgId: string, dto: CreateFieldAgentDto) {
    this.logger.log(`Creating field agent: name=${dto.name}, orgId=${orgId}`);

    const names = dto.name.trim().split(' ');
    const firstName = names[0] || '';
    const lastName = names.slice(1).join(' ') || 'Agent';
    const email = dto.email ? dto.email.toLowerCase() : null;
    const phone = dto.phonenumber;

    // Default code & password hash
    const agentCode = `FA-${Math.floor(1000 + Math.random() * 9000)}`;
    const defaultPasswordHash = await bcrypt.hash('wecollect_agent_secret', 10);

    const result: any = await this.prisma.$queryRawUnsafe(`
      INSERT INTO api.field_agents (
        id, 
        organization_id, 
        code, 
        first_name, 
        last_name, 
        email, 
        phone, 
        password_hash, 
        is_active, 
        is_verified, 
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
        true, 
        true, 
        NOW(), 
        NOW()
      ) 
      RETURNING 
        id, 
        code, 
        first_name AS "firstName", 
        last_name AS "lastName", 
        email, 
        phone, 
        is_active AS "isActive";
    `, orgId, agentCode, firstName, lastName, email, phone, defaultPasswordHash);

    return result[0];
  }

  async deleteFieldAgent(orgId: string, id: string) {
    this.logger.log(`Deactivating/deleting field agent: id=${id}, orgId=${orgId}`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      UPDATE api.field_agents
      SET deleted_at = NOW(), is_active = false, updated_at = NOW()
      WHERE id::text = $1 AND organization_id::text = $2
      RETURNING id;
    `, id, orgId);

    if (!result || result.length === 0) {
      throw new NotFoundException(`Field agent with ID ${id} not found under organization`);
    }

    return {
      success: true,
      message: 'Field agent deactivated and soft-deleted successfully',
      id: result[0].id,
    };
  }
}
