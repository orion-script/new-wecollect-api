import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MetricsService } from './metrics.service';
import { TimelineQueryDto, MetricsQueryDto } from './dto/metrics.dto';

@ApiTags('Metrics')
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Get('timeline')
  @ApiOperation({ summary: 'Get entries timeline metrics' })
  @ApiResponse({ status: 200, description: 'Timeline data retrieved successfully.' })
  async getTimeline(@Query() queryDto: TimelineQueryDto) {
    return this.metricsService.getTimeline(queryDto);
  }

  @Get('averageTimeTaken')
  @ApiOperation({ summary: 'Get average time elapsed between creation and submission of entries' })
  @ApiResponse({ status: 200, description: 'Average time taken retrieved successfully.' })
  async getAverageTimeTaken(@Query() queryDto: MetricsQueryDto) {
    return this.metricsService.getAverageTimeTaken(queryDto);
  }

  @Get('location')
  @ApiOperation({ summary: 'Get records grouped by location' })
  @ApiResponse({ status: 200, description: 'Location data retrieved successfully.' })
  async getLocationData(@Query() queryDto: MetricsQueryDto) {
    return this.metricsService.getLocationData(queryDto);
  }

  @Get('agentAvailability')
  @ApiOperation({ summary: 'Get agent status metrics' })
  @ApiResponse({ status: 200, description: 'Agent availability data retrieved successfully.' })
  async getAgentAvailability(@Query() queryDto: MetricsQueryDto) {
    return this.metricsService.getAgentAvailability(queryDto);
  }

  @Get('status')
  @ApiOperation({ summary: 'Get record status distribution metrics' })
  @ApiResponse({ status: 200, description: 'Status distribution retrieved successfully.' })
  async getStatusDistribution(@Query() queryDto: MetricsQueryDto) {
    return this.metricsService.getStatusDistribution(queryDto);
  }

  @Get('records')
  @ApiOperation({ summary: 'Get total records count and records per day averages' })
  @ApiResponse({ status: 200, description: 'Records summary count retrieved successfully as [total, perDay].' })
  async getRecordsSummary(@Query() queryDto: MetricsQueryDto) {
    return this.metricsService.getRecordsSummary(queryDto);
  }
}
