import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ActivityLogsService } from './activity-logs.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { ActivityLogsQueryDto,
  ActivityLogCountQueryDto,
} from './dto/activity-logs.dto';

@ApiTags('Activity Logs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('activity-logs')
export class ActivityLogsController {
  constructor(private readonly activityLogsService: ActivityLogsService) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated activity logs for organization' })
  @ApiResponse({ status: 200, description: 'List of activity logs.' })
  async getActivityLogs(@CurrentUser() user: any, @Query() queryDto: ActivityLogsQueryDto) {
    return this.activityLogsService.getActivityLogs(user.orgId, queryDto);
  }

  @Get('count')
  @ApiOperation({ summary: 'Get total count of activity logs' })
  @ApiResponse({ status: 200, description: 'Log count.' })
  async getActivityLogCount(@CurrentUser() user: any, @Query() queryDto: ActivityLogCountQueryDto) {
    return this.activityLogsService.getActivityLogCount(user.orgId, queryDto);
  }
}
