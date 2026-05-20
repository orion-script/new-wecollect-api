import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ChartDataController } from './chart-data.controller';
import { ChartDataService } from './chart-data.service';

@Module({
  imports: [PrismaModule],
  controllers: [ChartDataController],
  providers: [ChartDataService],
  exports: [ChartDataService],
})
export class ChartDataModule {}
