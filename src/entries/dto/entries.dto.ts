import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsArray, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class EntriesQueryDto {
  @ApiProperty({ description: 'The parent form ID' })
  @IsNotEmpty()
  @IsString()
  formId!: string;

  @ApiPropertyOptional({ description: 'Page number for pagination', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Number of entries per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  count?: number;

  @ApiPropertyOptional({ description: 'Search filter text' })
  @IsOptional()
  @IsString()
  query?: string;

  @ApiPropertyOptional({ description: 'Filter range starting date' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ description: 'Filter range ending date' })
  @IsOptional()
  @IsString()
  to?: string;

  @ApiPropertyOptional({ description: 'Filter category/status option' })
  @IsOptional()
  @IsString()
  filterBy?: string;

  @ApiPropertyOptional({ description: 'Sorting order expression' })
  @IsOptional()
  @IsString()
  sortBy?: string;
}

export class ApproveEntriesDto {
  @ApiProperty({ description: 'Array of entry IDs to approve/reject', type: [String] })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  entries!: string[];

  @ApiProperty({ description: 'Status to apply (approved, rejected)' })
  @IsNotEmpty()
  @IsString()
  status!: string;
}
