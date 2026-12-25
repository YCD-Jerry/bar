import { IsOptional, IsString, Length, Matches } from 'class-validator';

export class WxLoginDto {
  /** wx.login() 拿到的 code */
  @IsString()
  code!: string;

  @IsOptional() @IsString() nickname?: string;
  @IsOptional() @IsString() avatar?: string;
}

/** 这里只看是不是 11 位，号段由 SmsService 查，因为测试账号的号码不是真号段 */
export class SmsSendDto {
  @Matches(/^1\d{10}$/)
  phone!: string;
}

export class SmsLoginDto {
  @Matches(/^1\d{10}$/)
  phone!: string;

  @Length(6, 6)
  code!: string;
}
