import { Controller, Get, Post, Delete, Body, Query, Param, UseGuards, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { FieldAgentService } from './field-agent.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { FieldAgentsQueryDto, AssignedAgentsQueryDto, NotAssignedAgentsQueryDto, CreateFieldAgentDto } from './dto/field-agent.dto';

@ApiTags('Field Agents')
@Controller('field-agent')
export class FieldAgentController {
  constructor(private readonly fieldAgentService: FieldAgentService) {}

  @Get('count')
  @ApiOperation({ summary: 'Get count of active vs inactive field agents' })
  @ApiResponse({ status: 200, description: 'Agent count retrieved successfully as [active, inactive].', type: [Number] })
  async getAgentCount() {
    return this.fieldAgentService.getAgentCount();
  }

  @Get()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get paginated list of field agents' })
  @ApiResponse({ status: 200, description: 'Agents list retrieved successfully.' })
  async getFieldAgents(@CurrentUser() user: any, @Query() queryDto: FieldAgentsQueryDto) {
    return this.fieldAgentService.getFieldAgents(user.orgId, queryDto);
  }

  @Get('assigned')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get agents assigned to a specific form' })
  @ApiResponse({ status: 200, description: 'List of assigned agents.' })
  async getFieldAgentsAssigned(@CurrentUser() user: any, @Query() queryDto: AssignedAgentsQueryDto) {
    return this.fieldAgentService.getFieldAgentsAssigned(user.orgId, queryDto);
  }

  @Get('not-assigned')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get agents not assigned to a specific form' })
  @ApiResponse({ status: 200, description: 'List of not-assigned agents.' })
  async getFieldAgentsNotAssigned(@CurrentUser() user: any, @Query() queryDto: NotAssignedAgentsQueryDto) {
    return this.fieldAgentService.getFieldAgentsNotAssigned(user.orgId, queryDto);
  }

  @Get('export')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Export agents list' })
  @ApiResponse({ status: 200, description: 'Export agents list.' })
  async exportFieldAgents(@CurrentUser() user: any) {
    const queryDto = { page: 1, count: 5000 };
    return this.fieldAgentService.getFieldAgents(user.orgId, queryDto);
  }

  @Get(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a single field agent by ID' })
  @ApiResponse({ status: 200, description: 'Field agent details.' })
  async getFieldAgentById(@CurrentUser() user: any, @Param('id') id: string) {
    return this.fieldAgentService.getFieldAgentById(user.orgId, id);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a new field agent' })
  @ApiBody({ type: CreateFieldAgentDto })
  @ApiResponse({ status: 201, description: 'Field agent created successfully.' })
  async createFieldAgent(@CurrentUser() user: any, @Body() dto: CreateFieldAgentDto) {
    return this.fieldAgentService.createFieldAgent(user.orgId, dto);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Deactivate and delete a field agent' })
  @ApiResponse({ status: 200, description: 'Field agent soft-deleted successfully.' })
  async deleteFieldAgent(@CurrentUser() user: any, @Param('id') id: string) {
    return this.fieldAgentService.deleteFieldAgent(user.orgId, id);
  }
}
