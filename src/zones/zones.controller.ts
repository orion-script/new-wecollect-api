import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { ZonesService } from './zones.service';
import { ZonesQueryDto, CreateZoneDto } from './dto/zones.dto';

@ApiTags('Zones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('api/zones')
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) {}

  @Get()
  @ApiOperation({ summary: 'Get list of zones' })
  @ApiResponse({ status: 200, description: 'Zones successfully retrieved' })
  async getZones(@CurrentUser() user: any, @Query() queryDto: ZonesQueryDto) {
    return this.zonesService.getZones(user.orgId, queryDto);
  }

  @Post()
  @ApiOperation({ summary: 'Create a new zone' })
  @ApiResponse({ status: 201, description: 'Zone successfully created' })
  async createZone(@CurrentUser() user: any, @Body() dto: CreateZoneDto) {
    return this.zonesService.createZone(user.orgId, dto);
  }
}
