import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsArray, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class CollectionsQueryDto {
  @ApiPropertyOptional({ description: 'Optional entry ID filter' })
  @IsOptional()
  @IsString()
  entryId?: string;

  @ApiPropertyOptional({ description: 'Page number for pagination', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Number of items per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  count?: number;
}

export class ApproveCollectionsDto {
  @ApiProperty({ description: 'Array of collection IDs to approve/reject', type: [String] })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  collections!: string[];

  @ApiProperty({ description: 'The new status (e.g. approved, rejected, pending)' })
  @IsNotEmpty()
  @IsString()
  status!: string;
}
