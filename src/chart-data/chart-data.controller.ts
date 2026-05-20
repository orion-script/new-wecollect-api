import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ChartDataService } from './chart-data.service';

@ApiTags('Chart Data')
@Controller('chart-data')
export class ChartDataController {
  constructor(private readonly chartDataService: ChartDataService) {}

  @Get('line')
  @ApiOperation({ summary: 'Get line chart timeline data' })
  @ApiResponse({ status: 200, description: 'Line chart data retrieved successfully.' })
  async getLineChartData() {
    return this.chartDataService.getLineChartData();
  }

  @Get('doughnut')
  @ApiOperation({ summary: 'Get doughnut chart status data' })
  @ApiResponse({ status: 200, description: 'Doughnut chart data retrieved successfully.' })
  async getDoughnutChartData() {
    return this.chartDataService.getDoughnutChartData();
  }
}
