import { IsOptional, IsString, IsArray, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ZonesQueryDto {
  @ApiPropertyOptional({ description: 'Parent Zone ID' })
  @IsOptional()
  @IsString()
  parentId?: string;
}

export class PolygonPointDto {
  @ApiProperty({ description: 'Latitude' })
  @IsNumber()
  latitude: number;

  @ApiProperty({ description: 'Longitude' })
  @IsNumber()
  longitude: number;
}

export class CreateZoneDto {
  @ApiProperty({ description: 'Name of the zone' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Array of coordinates for boundary polygon', type: [PolygonPointDto] })
  @IsArray()
  polygons: PolygonPointDto[];

  @ApiPropertyOptional({ description: 'Parent Zone ID (UUID)' })
  @IsOptional()
  @IsString()
  parentId?: string;
}
