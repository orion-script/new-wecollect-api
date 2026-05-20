import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class FieldAgentsQueryDto {
  @ApiPropertyOptional({ description: 'Optional form ID filter' })
  @IsOptional()
  @IsString()
  formId?: string;

  @ApiPropertyOptional({ description: 'Agent active status filter (active, inactive, all)' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'Page number for pagination', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ description: 'Number of agents per page', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  count?: number;
}

export class AssignedAgentsQueryDto {
  @ApiProperty({ description: 'The form ID' })
  @IsNotEmpty()
  @IsString()
  formId!: string;

  @ApiPropertyOptional({ description: 'Optional assigned status' })
  @IsOptional()
  @IsString()
  assignedStatus?: string;
}

export class NotAssignedAgentsQueryDto {
  @ApiProperty({ description: 'The form ID' })
  @IsNotEmpty()
  @IsString()
  formId!: string;
}

export class CreateFieldAgentDto {
  @ApiProperty({ description: 'First name and last name of the agent' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiPropertyOptional({ description: 'Agent email address' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ description: 'Agent phone number' })
  @IsNotEmpty()
  @IsString()
  phonenumber!: string;
}
