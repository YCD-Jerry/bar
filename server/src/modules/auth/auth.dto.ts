import { IsMobilePhone, IsOptional, IsString, Length } from 'class-validator';

export class WxLoginDto {
  /** wx.login() 拿到的 code */
  @IsString()
  code!: string;

  @IsOptional() @IsString() nickname?: string;
  @IsOptional() @IsString() avatar?: string;
}

export class SmsSendDto {
  @IsMobilePhone('zh-CN')
  phone!: string;
}

export class SmsLoginDto {
  @IsMobilePhone('zh-CN')
  phone!: string;

  @Length(6, 6)
  code!: string;
}
