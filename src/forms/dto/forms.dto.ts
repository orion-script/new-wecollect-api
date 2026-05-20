import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsInt, Min, IsString, IsBoolean, IsArray, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class FormsQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Page number' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 10, description: 'Number of forms per page' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  count?: number = 10;

  @ApiPropertyOptional({ example: 'Survey', description: 'Search term for name or description' })
  @IsOptional()
  @IsString()
  query?: string;
}

export class FormEntriesQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Page number' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 5, description: 'Number of entries per page' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  count?: number = 5;
}

export class CreateFormDto {
  @ApiProperty({ description: 'The form project name' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiPropertyOptional({ description: 'A brief description of the form' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Form filler instructions' })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({ description: 'Location address' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Requires GPS location' })
  @IsOptional()
  @IsBoolean()
  requiresLocation?: boolean;

  @ApiPropertyOptional({ description: 'Requires uploading photo' })
  @IsOptional()
  @IsBoolean()
  requiresPhoto?: boolean;

  @ApiPropertyOptional({ description: 'Requires capturing user signature' })
  @IsOptional()
  @IsBoolean()
  requiresSignature?: boolean;

  @ApiPropertyOptional({ description: 'Allows offline submissions' })
  @IsOptional()
  @IsBoolean()
  allowOffline?: boolean;

  @ApiPropertyOptional({ description: 'Allows multiple submissions from same agent' })
  @IsOptional()
  @IsBoolean()
  allowMultiple?: boolean;
}

export class UpdateFormDto {
  @ApiPropertyOptional({ description: 'The form project name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'A brief description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Filler instructions' })
  @IsOptional()
  @IsString()
  instructions?: string;

  @ApiPropertyOptional({ description: 'Location address' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Requires GPS location' })
  @IsOptional()
  @IsBoolean()
  requiresLocation?: boolean;

  @ApiPropertyOptional({ description: 'Requires uploading photo' })
  @IsOptional()
  @IsBoolean()
  requiresPhoto?: boolean;

  @ApiPropertyOptional({ description: 'Requires capturing user signature' })
  @IsOptional()
  @IsBoolean()
  requiresSignature?: boolean;

  @ApiPropertyOptional({ description: 'Allows offline submissions' })
  @IsOptional()
  @IsBoolean()
  allowOffline?: boolean;

  @ApiPropertyOptional({ description: 'Allows multiple submissions from same agent' })
  @IsOptional()
  @IsBoolean()
  allowMultiple?: boolean;
}

export class AssignFormsDto {
  @ApiProperty({ description: 'Array of form IDs to assign', type: [String] })
  @IsNotEmpty()
  @IsArray()
  @IsString({ each: true })
  forms!: string[];

  @ApiProperty({ description: 'The field agent ID' })
  @IsNotEmpty()
  @IsString()
  fieldAgentId!: string;
}

export class FormFieldsDto {
  @ApiProperty({ description: 'Array of fields configuration objects', type: [Object] })
  @IsNotEmpty()
  @IsArray()
  fields!: any[];
}
