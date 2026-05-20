import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { FieldAgentController } from './field-agent.controller';
import { FieldAgentService } from './field-agent.service';

import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [FieldAgentController],
  providers: [FieldAgentService],
  exports: [FieldAgentService],
})
export class FieldAgentModule {}
