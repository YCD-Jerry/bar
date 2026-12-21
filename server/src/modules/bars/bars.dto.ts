import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateBarDto {
  @IsString() name!: string;
  @IsOptional() @IsString() district?: string;
  @IsOptional() @IsString() address?: string;
  /** GCJ-02 */
  @IsNumber() lat!: number;
  @IsNumber() lng!: number;
  @IsOptional() @IsString() coverUrl?: string;
  @IsOptional() @IsArray() tags?: string[];
  @IsOptional() @IsInt() @Min(0) avgPrice?: number;
  @IsOptional() @IsString() openHours?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsBoolean() showOnMap?: boolean;
  @IsOptional() @IsBoolean() partnered?: boolean;
}

export class MapQueryDto {
  /** 视野范围（GCJ-02），不传则返回全部 */
  @IsOptional() @Type(() => Number) @IsNumber() minLat?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxLat?: number;
  @IsOptional() @Type(() => Number) @IsNumber() minLng?: number;
  @IsOptional() @Type(() => Number) @IsNumber() maxLng?: number;
  @IsOptional() @IsString() district?: string;
  @IsOptional() @IsString() tag?: string;
}
