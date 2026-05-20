import { Controller, Get, Post, Put, Delete, Body, Query, Param, UseGuards, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { FormsService } from './forms.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { FormsQueryDto, FormEntriesQueryDto, CreateFormDto, UpdateFormDto, AssignFormsDto, FormFieldsDto } from './dto/forms.dto';

@ApiTags('Forms')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('forms')
export class FormsController {
  constructor(private readonly formsService: FormsService) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated list of forms/projects' })
  @ApiResponse({ status: 200, description: 'Forms retrieved successfully.' })
  async getForms(@CurrentUser() user: any, @Query() queryDto: FormsQueryDto) {
    return this.formsService.getForms(user.orgId, queryDto);
  }

  @Get('count')
  @ApiOperation({ summary: 'Get count of forms' })
  @ApiResponse({ status: 200, description: 'Count retrieved.' })
  async getFormsCount(@CurrentUser() user: any, @Query('status') status?: string) {
    return this.formsService.getFormsCount(user.orgId, status);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single form project details' })
  @ApiParam({ name: 'id', description: 'Form UUID' })
  @ApiResponse({ status: 200, description: 'Form details retrieved.' })
  async getFormById(@CurrentUser() user: any, @Param('id') id: string) {
    return this.formsService.getFormById(user.orgId, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new form project' })
  @ApiBody({ type: CreateFormDto })
  @ApiResponse({ status: 201, description: 'Form created.' })
  async createForm(@CurrentUser() user: any, @Body() dto: CreateFormDto) {
    return this.formsService.createForm(user.orgId, dto);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update a form project' })
  @ApiParam({ name: 'id', description: 'Form UUID' })
  @ApiBody({ type: UpdateFormDto })
  @ApiResponse({ status: 200, description: 'Form updated.' })
  async updateForm(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: UpdateFormDto) {
    return this.formsService.updateForm(user.orgId, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete and archive a form project' })
  @ApiParam({ name: 'id', description: 'Form UUID' })
  @ApiResponse({ status: 200, description: 'Form archived.' })
  async deleteForm(@CurrentUser() user: any, @Param('id') id: string) {
    return this.formsService.deleteForm(user.orgId, id);
  }

  @Post('assign')
  @HttpCode(200)
  @ApiOperation({ summary: 'Assign multiple forms to a field agent' })
  @ApiBody({ type: AssignFormsDto })
  @ApiResponse({ status: 200, description: 'Forms assigned successfully.' })
  async assignForms(@CurrentUser() user: any, @Body() dto: AssignFormsDto) {
    return this.formsService.assignForms(user.orgId, dto);
  }

  @Post('unassign')
  @HttpCode(200)
  @ApiOperation({ summary: 'Unassign multiple forms from a field agent' })
  @ApiBody({ type: AssignFormsDto })
  @ApiResponse({ status: 200, description: 'Forms unassigned successfully.' })
  async unassignForms(@CurrentUser() user: any, @Body() dto: AssignFormsDto) {
    return this.formsService.unassignForms(user.orgId, dto);
  }

  @Post(':id/fields')
  @HttpCode(200)
  @ApiOperation({ summary: 'Add fields configurations to a form' })
  @ApiParam({ name: 'id', description: 'Form UUID' })
  @ApiBody({ type: FormFieldsDto })
  @ApiResponse({ status: 200, description: 'Fields added.' })
  async addFieldsToForm(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: FormFieldsDto) {
    return this.formsService.addFieldsToForm(user.orgId, id, dto);
  }

  @Get(':id/fields')
  @ApiOperation({ summary: 'Get fields configurations of a form' })
  @ApiParam({ name: 'id', description: 'Form UUID' })
  @ApiResponse({ status: 200, description: 'List of fields.' })
  async getFormFields(@CurrentUser() user: any, @Param('id') id: string) {
    return this.formsService.getFormFields(user.orgId, id);
  }

  @Put(':id/fields')
  @ApiOperation({ summary: 'Update/sync fields configurations of a form' })
  @ApiParam({ name: 'id', description: 'Form UUID' })
  @ApiBody({ type: FormFieldsDto })
  @ApiResponse({ status: 200, description: 'Fields updated.' })
  async updateFormFields(@CurrentUser() user: any, @Param('id') id: string, @Body() dto: FormFieldsDto) {
    return this.formsService.updateFormFields(user.orgId, id, dto);
  }

  @Post(':id/pay')
  @HttpCode(200)
  @ApiOperation({ summary: 'Process payment activation for a form project' })
  @ApiParam({ name: 'id', description: 'Form UUID' })
  @ApiResponse({ status: 200, description: 'Payment successful, form active.' })
  async pay(@CurrentUser() user: any, @Param('id') id: string) {
    return this.formsService.pay(user.orgId, id);
  }

  @Get(':id/entries')
  @ApiOperation({ summary: 'Get recent data entries for a specific form (or all forms if id is 0)' })
  @ApiParam({ name: 'id', description: 'Form UUID, or 0 for all forms' })
  @ApiResponse({ status: 200, description: 'Entries retrieved successfully.' })
  async getFormEntries(@Param('id') formId: string, @Query() queryDto: FormEntriesQueryDto) {
    return this.formsService.getFormEntries(formId, queryDto);
  }
}
