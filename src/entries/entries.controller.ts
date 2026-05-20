import { Controller, Get, Post, Body, Query, UseGuards, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { EntriesService } from './entries.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { EntriesQueryDto, ApproveEntriesDto } from './dto/entries.dto';

@ApiTags('Entries')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('entries')
export class EntriesController {
  constructor(private readonly entriesService: EntriesService) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated list of entries for a form' })
  @ApiResponse({ status: 200, description: 'Entries list retrieved.' })
  async getEntries(@CurrentUser() user: any, @Query() queryDto: EntriesQueryDto) {
    return this.entriesService.getEntries(user.orgId, queryDto);
  }

  @Post('approve')
  @HttpCode(200)
  @ApiOperation({ summary: 'Bulk approve or reject entries' })
  @ApiResponse({ status: 200, description: 'Entries status updated.' })
  async approveEntries(@CurrentUser() user: any, @Body() dto: ApproveEntriesDto) {
    return this.entriesService.approveEntries(user.orgId, user.id, dto);
  }

  @Get('export')
  @ApiOperation({ summary: 'Export entries list' })
  @ApiResponse({ status: 200, description: 'Export records details list.' })
  async exportEntries(@CurrentUser() user: any, @Query() queryDto: EntriesQueryDto) {
    // Return larger page capacity for export
    const exportDto = { ...queryDto, page: 1, count: 5000 };
    return this.entriesService.getEntries(user.orgId, exportDto);
  }
}
