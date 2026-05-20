import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChartDataService {
  private readonly logger = new Logger(ChartDataService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getLineChartData() {
    this.logger.log('Fetching overview line chart timeline data');

    // Query latest 10 days of entries with data to show historical database content beautifully
    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        TO_CHAR(created_at, 'DD Mon') AS label,
        COUNT(*)::int AS count,
        DATE(created_at) AS date_val
      FROM api.entries
      WHERE deleted_at IS NULL
      GROUP BY label, date_val
      ORDER BY date_val DESC
      LIMIT 10;
    `);

    // Reverse the result to display chronological ascending order (left to right)
    const reversedResult = [...result].reverse();

    const labels = reversedResult.map((r: any) => r.label);
    const data = reversedResult.map((r: any) => r.count);

    // Fallback if empty
    if (labels.length === 0) {
      return {
        labels: ['No Data'],
        data: [0],
      };
    }

    return {
      labels,
      data,
    };
  }

  async getDoughnutChartData() {
    this.logger.log('Fetching overview doughnut chart status distribution data');

    const result: any = await this.prisma.$queryRawUnsafe(`
      SELECT 
        COALESCE(status, 'PENDING') AS status,
        COUNT(*)::int AS count
      FROM api.entries
      WHERE deleted_at IS NULL
      GROUP BY status
      ORDER BY count DESC;
    `);

    const labels = result.map((r: any) => r.status.toUpperCase());
    const data = result.map((r: any) => r.count);

    if (labels.length === 0) {
      return {
        labels: ['NO DATA'],
        data: [0],
      };
    }

    return {
      labels,
      data,
    };
  }
}
