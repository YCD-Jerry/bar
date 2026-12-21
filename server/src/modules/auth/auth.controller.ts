import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SmsLoginDto, SmsSendDto, WxLoginDto } from './auth.dto';
import { CurrentUser, JwtUser, Public } from '../../common/auth.decorators';

@ApiTags('登录')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('wechat')
  wechat(@Body() dto: WxLoginDto) {
    return this.auth.loginByWechat(dto.code, dto);
  }

  @Public()
  @Post('sms/send')
  sendSms(@Body() dto: SmsSendDto) {
    return this.auth.sendSms(dto.phone);
  }

  @Public()
  @Post('sms/login')
  smsLogin(@Body() dto: SmsLoginDto) {
    return this.auth.loginBySms(dto.phone, dto.code);
  }

  /** 角色变化（如成为组局人）后换新 token */
  @Post('refresh')
  refresh(@CurrentUser() u: JwtUser) {
    return this.auth.refresh(u.sub);
  }
}
