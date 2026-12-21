import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * 微信小程序登录：code2Session。api.weixin.qq.com 为国内域名，服务器部署在国内云即可直连。
 * 未配置 WX_MP_APPID 时进入开发模式，直接把 code 当 openid，便于本地/H5 调试。
 */
@Injectable()
export class WechatClient {
  private readonly logger = new Logger(WechatClient.name);
  constructor(private readonly config: ConfigService) {}

  async code2Session(code: string): Promise<{ openid: string; unionid?: string }> {
    const appid = this.config.get<string>('wx.mpAppId');
    const secret = this.config.get<string>('wx.mpSecret');
    if (!appid || !secret) {
      this.logger.warn('未配置小程序 AppID，使用开发模式登录');
      return { openid: `dev_${code}` };
    }
    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appid}&secret=${secret}&js_code=${encodeURIComponent(code)}&grant_type=authorization_code`;
    const res = await fetch(url);
    const body = (await res.json()) as { openid?: string; unionid?: string; errcode?: number; errmsg?: string };
    if (!body.openid) throw new Error(`微信登录失败: ${body.errcode} ${body.errmsg}`);
    return { openid: body.openid, unionid: body.unionid };
  }
}
