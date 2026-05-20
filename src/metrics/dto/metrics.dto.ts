import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsIn } from 'class-validator';

export class TimelineQueryDto {
  @ApiPropertyOptional({ example: '0', description: 'Form UUID, or 0 for all forms' })
  @IsOptional()
  @IsString()
  formId?: string = '0';

  @ApiPropertyOptional({ example: 'day', enum: ['day', 'week', 'month', 'year'], description: 'Timeline interval' })
  @IsOptional()
  @IsString()
  @IsIn(['day', 'week', 'month', 'year'])
  timeline?: string = 'day';
}

export class MetricsQueryDto {
  @ApiPropertyOptional({ example: '0', description: 'Form UUID, or 0 for all forms' })
  @IsOptional()
  @IsString()
  formId?: string = '0';
}
