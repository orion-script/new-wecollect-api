import { IsOptional, IsString, IsInt, Min, IsNumber, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TransactionsQueryDto {
  @ApiPropertyOptional({ description: 'Number of items per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  count?: number;

  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;
}

export class CreateTransactionDto {
  @ApiProperty({ description: 'The amount of transaction' })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount: number;

  @ApiProperty({ description: 'Array of field agent IDs', type: [String] })
  @IsArray()
  @IsString({ each: true })
  fieldAgentId: string[];

  @ApiPropertyOptional({ description: 'Form ID' })
  @IsOptional()
  @IsString()
  formId?: string;
}
