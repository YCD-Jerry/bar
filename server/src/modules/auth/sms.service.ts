import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomInt } from 'crypto';
import { CacheService } from '../../common/cache.service';
import { BizException, ErrorCode } from '../../common/biz.exception';

/**
 * 短信验证码（APP 端登录 / 绑定手机号用）。
 * TODO: 接入腾讯云 SMS（需已备案主体申请短信签名与模板）。当前未配置时把验证码打到日志。
 */
@Injectable()
export class SmsService {
  private readonly logger = new Logger(SmsService.name);
  constructor(private readonly cache: CacheService, private readonly config: ConfigService) {}

  async send(phone: string): Promise<string | undefined> {
    if (await this.cache.get(`sms:lock:${phone}`)) throw new BizException(42901, '发送太频繁，请稍后再试', 429);
    const code = String(randomInt(100000, 999999));
    await this.cache.set(`sms:code:${phone}`, code, 300);
    await this.cache.set(`sms:lock:${phone}`, '1', 60);
    // TODO: 调用腾讯云 SMS SendSms
    this.logger.log(`[DEV] 短信验证码 ${phone}: ${code}`);
    // 非生产环境把验证码返回，方便联调
    return this.config.get('env') === 'production' ? undefined : code;
  }

  async verify(phone: string, code: string): Promise<void> {
    const real = await this.cache.get(`sms:code:${phone}`);
    if (!real || real !== code) throw new BizException(ErrorCode.SMS_CODE_INVALID, '验证码错误或已过期');
    await this.cache.del(`sms:code:${phone}`);
  }
}
