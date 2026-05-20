import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TransactionsQueryDto, CreateTransactionDto } from './dto/transactions.dto';

@Injectable()
export class TransactionsService {
  private readonly logger = new Logger(TransactionsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getTransactions(orgId: string, queryDto: TransactionsQueryDto) {
    const page = queryDto.page || 1;
    const count = queryDto.count || 10;
    const offset = (page - 1) * count;

    this.logger.log(`Fetching transactions: orgId=${orgId}, page=${page}, count=${count}`);

    // Fetch transactions with organization logic & legacy fallback
    const transactions: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        t.id,
        t.amount::double precision AS amount,
        t.created_at AS "createdAt",
        t.reference,
        'wallet' AS type,
        t.status,
        t.metadata,
        c.id AS "collectionId",
        f.id AS "formId",
        f.name AS "formName"
      FROM api.transactions t
      LEFT JOIN api.collections c ON t.collection_id = c.id
      LEFT JOIN api.field_agents a ON c.field_agent_id = a.id
      LEFT JOIN api.forms f ON c.entry_id = f.id OR (t.metadata->>'formId')::uuid = f.id
      WHERE 
        (c.id IS NOT NULL AND a.organization_id::text = $1)
        OR (c.id IS NULL AND (t.metadata->>'organizationId') = $1)
        OR (c.id IS NULL AND t.metadata IS NULL) -- Fallback for legacy mock data
      ORDER BY t.created_at DESC
      LIMIT $2 OFFSET $3;
    `, orgId, count, offset);

    // Map output schema
    const mappedTransactions = transactions.map((t: any) => ({
      id: t.id,
      amount: t.amount,
      createdAt: t.createdAt,
      reference: t.reference,
      type: t.type || 'wallet',
      status: t.status ? t.status.toLowerCase() : 'pending',
      metadata: {
        totalAmount: t.amount,
      },
      form: t.formId ? {
        id: t.formId,
        name: t.formName || 'Form Project',
      } : null,
    }));

    // Count query
    const totalCountResult: any = await this.prisma.$queryRawUnsafe(`
      SELECT COUNT(*)::int AS count
      FROM api.transactions t
      LEFT JOIN api.collections c ON t.collection_id = c.id
      LEFT JOIN api.field_agents a ON c.field_agent_id = a.id
      WHERE 
        (c.id IS NOT NULL AND a.organization_id::text = $1)
        OR (c.id IS NULL AND (t.metadata->>'organizationId') = $1)
        OR (c.id IS NULL AND t.metadata IS NULL);
    `, orgId);

    const total = totalCountResult[0]?.count ?? 0;

    return {
      count: total,
      transactions: mappedTransactions,
    };
  }

  async getTransactionById(orgId: string, id: string) {
    this.logger.log(`Fetching single transaction: id=${id}`);

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        t.id,
        t.amount::double precision AS amount,
        t.created_at AS "createdAt",
        t.reference,
        'wallet' AS type,
        t.status,
        t.metadata,
        f.id AS "formId",
        f.name AS "formName"
      FROM api.transactions t
      LEFT JOIN api.collections c ON t.collection_id = c.id
      LEFT JOIN api.field_agents a ON c.field_agent_id = a.id
      LEFT JOIN api.forms f ON c.entry_id = f.id OR (t.metadata->>'formId')::uuid = f.id
      WHERE t.id::text = $1 LIMIT 1;
    `, id);

    if (!result || result.length === 0) {
      throw new NotFoundException(`Transaction with ID ${id} not found`);
    }

    const mainTx = result[0];

    // Fetch individual/sub-transactions in this batch
    const subTransactions: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        t.id,
        t.amount::double precision AS amount,
        t.reference,
        t.created_at AS "createdAt",
        t.status,
        'wallet' AS type,
        a.id AS "agentId",
        (a.first_name || ' ' || a.last_name) AS "agentName"
      FROM api.transactions t
      LEFT JOIN api.collections c ON t.collection_id = c.id
      LEFT JOIN api.field_agents a ON c.field_agent_id = a.id OR (t.metadata->>'fieldAgentId')::uuid = a.id
      WHERE t.id::text = $1 OR t.reference = $2;
    `, id, mainTx.reference);

    const mappedSub = subTransactions.map((sub: any) => ({
      id: sub.id,
      amount: sub.amount,
      reference: sub.reference,
      createdAt: sub.createdAt,
      status: sub.status ? sub.status.toLowerCase() : 'pending',
      type: sub.type || 'wallet',
      fieldAgent: sub.agentId ? {
        id: sub.agentId,
        name: sub.agentName || 'Field Agent',
      } : null,
    }));

    return {
      id: mainTx.id,
      amount: mainTx.amount,
      createdAt: mainTx.createdAt,
      reference: mainTx.reference,
      type: mainTx.type || 'wallet',
      status: mainTx.status ? mainTx.status.toLowerCase() : 'pending',
      metadata: {
        totalAmount: mainTx.amount,
      },
      form: mainTx.formId ? {
        id: mainTx.formId,
        name: mainTx.formName || 'Form Project',
      } : null,
      transactions: mappedSub,
    };
  }

  async getAgentTransactions(orgId: string, agentId: string) {
    this.logger.log(`Fetching agent-scoped transactions: agentId=${agentId}`);

    const transactions: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        t.id,
        t.amount::double precision AS amount,
        t.reference,
        t.created_at AS "createdAt",
        t.status,
        'wallet' AS type,
        a.id AS "agentId",
        (a.first_name || ' ' || a.last_name) AS "agentName"
      FROM api.transactions t
      LEFT JOIN api.collections c ON t.collection_id = c.id
      LEFT JOIN api.field_agents a ON c.field_agent_id = a.id OR (t.metadata->>'fieldAgentId')::uuid = a.id
      WHERE a.id::text = $1 AND a.deleted_at IS NULL
      ORDER BY t.created_at DESC;
    `, agentId);

    return transactions.map((t: any) => ({
      id: t.id,
      amount: t.amount,
      reference: t.reference,
      createdAt: t.createdAt,
      status: t.status ? t.status.toLowerCase() : 'pending',
      type: t.type || 'wallet',
      fieldAgent: {
        id: t.agentId,
        name: t.agentName || 'Field Agent',
      },
    }));
  }

  async createTransaction(orgId: string, userId: string, dto: CreateTransactionDto) {
    this.logger.log(`Creating manual transaction(s): orgId=${orgId}, amount=${dto.amount}, agents=${dto.fieldAgentId.length}`);

    // Reference base for batch tracking
    const batchReference = `TX-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

    for (const agentId of dto.fieldAgentId) {
      const metadata = JSON.stringify({
        organizationId: orgId,
        creatorId: userId,
        formId: dto.formId || null,
        fieldAgentId: agentId,
      });

      const txReference = dto.fieldAgentId.length === 1 
        ? batchReference 
        : `${batchReference}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;

      await this.prisma.$queryRawUnsafe(`
        INSERT INTO api.transactions (
          id,
          reference,
          amount,
          fee,
          tax,
          net_amount,
          currency,
          status,
          metadata,
          created_at,
          updated_at
        ) VALUES (
          uuid_generate_v4(),
          $1,
          $2::numeric,
          0::numeric,
          0::numeric,
          $2::numeric,
          'NGN',
          'SUCCESS',
          $3::jsonb,
          NOW(),
          NOW()
        );
      `, txReference, dto.amount, metadata);
    }

    return {
      message: 'Manual transaction(s) created successfully',
      success: true,
      token: null,
    };
  }
}
