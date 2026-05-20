import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { FormsModule } from './forms/forms.module';
import { FieldAgentModule } from './field-agent/field-agent.module';
import { ChartDataModule } from './chart-data/chart-data.module';
import { MetricsModule } from './metrics/metrics.module';
import { UserModule } from './user/user.module';
import { ActivityLogsModule } from './activity-logs/activity-logs.module';
import { CollectionsModule } from './collections/collections.module';
import { EntriesModule } from './entries/entries.module';
import { TemplatesModule } from './templates/templates.module';
import { TransactionsModule } from './transactions/transactions.module';
import { ZonesModule } from './zones/zones.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    FormsModule,
    FieldAgentModule,
    ChartDataModule,
    MetricsModule,
    UserModule,
    ActivityLogsModule,
    CollectionsModule,
    EntriesModule,
    TemplatesModule,
    TransactionsModule,
    ZonesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
