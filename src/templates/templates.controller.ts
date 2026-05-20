import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TemplatesService } from './templates.service';
import { TemplatesQueryDto } from './dto/templates.dto';

@ApiTags('Templates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/templates')
export class TemplatesController {
  constructor(private readonly templatesService: TemplatesService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of form templates' })
  @ApiResponse({ status: 200, description: 'Templates successfully retrieved' })
  async getTemplates(@Query() queryDto: TemplatesQueryDto) {
    return this.templatesService.getTemplates(queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single template detail' })
  @ApiResponse({ status: 200, description: 'Template detail successfully retrieved' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async getTemplateById(@Param('id') id: string) {
    return this.templatesService.getTemplateById(id);
  }

  @Get(':id/fields')
  @ApiOperation({ summary: 'Get form fields associated with a template' })
  @ApiResponse({ status: 200, description: 'Template fields successfully retrieved' })
  async getTemplateFormFields(@Param('id') id: string) {
    return this.templatesService.getTemplateFormFields(id);
  }
}
