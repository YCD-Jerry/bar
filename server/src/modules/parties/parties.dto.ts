import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsDate, IsDivisibleBy, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

export class CreatePartyDto {
  @IsString() @MaxLength(64) title!: string;
  @IsOptional() @IsString() tableType?: string;
  /** 卡座买断成本（分） */
  @IsOptional() @IsInt() @Min(0) tableCost?: number;
  /** 组局人每人报价（分），整元，不传用默认值。平台服务费另加 */
  @IsOptional() @IsInt() @Min(100) @IsDivisibleBy(100) quote?: number;
  @IsInt() @Min(1) @Max(50) minPeople!: number;
  @IsInt() @Min(1) @Max(50) maxPeople!: number;
  /** 线下已经约好的人，只占座 */
  @IsOptional() @IsInt() @Min(0) @Max(49) offlineCount?: number;
  @Type(() => Date) @IsDate() startAt!: Date;
  /** 不传默认开场前 2 小时截止 */
  @IsOptional() @Type(() => Date) @IsDate() deadlineAt?: Date;
  /** 可选到店时间，至少一个 */
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(8) @Type(() => Date) @IsDate({ each: true }) slots!: Date[];
  @IsString() @Matches(/\S/) @MaxLength(120) meetPoint!: string;
  /** 电话和微信至少填一项 */
  @IsOptional() @Matches(/^(\+?[\d -]{5,19})?$/, { message: '电话号码不对' }) contactPhone?: string;
  @IsOptional() @IsString() @MaxLength(64) contactWechat?: string;
  @IsOptional() @IsString() description?: string;
}

export class OfflineDto {
  @IsInt() @Min(0) @Max(49) count!: number;
}

export class PickupCodeDto {
  @Matches(/^\d{6}$/, { message: '码是 6 位数字' }) code!: string;
}
export class VerifyPickupDto extends PickupCodeDto {
  @IsString() @MaxLength(32) orderNo!: string;
}

export class ListPartiesDto {
  @IsOptional() @Type(() => Number) @IsInt() barId?: number;
  @IsOptional() @IsString() district?: string;
  /** YYYY-MM-DD */
  @IsOptional() @IsString() date?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
}

export class ApplyOrganizerDto {
  @IsInt() barId!: number;
  @IsString() @MaxLength(32) realName!: string;
  @IsOptional() @IsString() wechatId?: string;
}
