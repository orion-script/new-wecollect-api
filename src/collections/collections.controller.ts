import { Controller, Get, Post, Body, Param, Query, UseGuards, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CollectionsService } from './collections.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { CollectionsQueryDto, ApproveCollectionsDto } from './dto/collections.dto';

@ApiTags('Collections')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('collections')
export class CollectionsController {
  constructor(private readonly collectionsService: CollectionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get paginated list of collection transactions' })
  @ApiResponse({ status: 200, description: 'Collections list retrieved.' })
  async getCollections(@CurrentUser() user: any, @Query() queryDto: CollectionsQueryDto) {
    return this.collectionsService.getCollections(user.orgId, queryDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get single collection details' })
  @ApiResponse({ status: 200, description: 'Collection details.' })
  async getCollectionById(@CurrentUser() user: any, @Param('id') id: string) {
    return this.collectionsService.getCollectionById(user.orgId, id);
  }

  @Post('approve')
  @HttpCode(200)
  @ApiOperation({ summary: 'Bulk approve or reject collections' })
  @ApiResponse({ status: 200, description: 'Collections updated successfully.' })
  async approveCollections(@CurrentUser() user: any, @Body() dto: ApproveCollectionsDto) {
    return this.collectionsService.approveCollections(user.orgId, user.id, dto);
  }
}
