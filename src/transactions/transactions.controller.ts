import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { TransactionsService } from './transactions.service';
import { TransactionsQueryDto, CreateTransactionDto } from './dto/transactions.dto';

@ApiTags('Transactions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/transactions')
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated list of transactions' })
  @ApiResponse({ status: 200, description: 'Transactions successfully retrieved' })
  async getTransactions(@CurrentUser() user: any, @Query() queryDto: TransactionsQueryDto) {
    return this.transactionsService.getTransactions(user.orgId, queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single transaction detail' })
  @ApiResponse({ status: 200, description: 'Transaction detail successfully retrieved' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async getTransactionById(@CurrentUser() user: any, @Param('id') id: string) {
    return this.transactionsService.getTransactionById(user.orgId, id);
  }

  @Get('agent/:id')
  @ApiOperation({ summary: 'Get transaction history for a single agent' })
  @ApiResponse({ status: 200, description: 'Agent transactions successfully retrieved' })
  async getAgentTransactions(@CurrentUser() user: any, @Param('id') id: string) {
    return this.transactionsService.getAgentTransactions(user.orgId, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create manual transaction(s)' })
  @ApiResponse({ status: 201, description: 'Manual transaction(s) successfully created' })
  async createTransaction(@CurrentUser() user: any, @Body() dto: CreateTransactionDto) {
    return this.transactionsService.createTransaction(user.orgId, user.id, dto);
  }
}
