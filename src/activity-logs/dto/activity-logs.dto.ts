import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ActivityLogsQueryDto {
  @ApiPropertyOptional({ description: 'Page number for pagination', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Number of logs per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  count?: number;

  @ApiPropertyOptional({ description: 'Filter search query term' })
  @IsOptional()
  @IsString()
  filterBy?: string;
}

export class ActivityLogCountQueryDto {
  @ApiPropertyOptional({ description: 'Log category filter' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ description: 'Filter search query term' })
  @IsOptional()
  @IsString()
  filterBy?: string;
}
