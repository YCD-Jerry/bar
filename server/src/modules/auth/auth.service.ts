import { ForbiddenException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../entities';
import { UserRole } from '../../common/enums';
import { AdminRole } from '../../common/permissions';
import { WechatClient } from './wechat.client';
import { SmsService } from './sms.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
    private readonly wechat: WechatClient,
    private readonly sms: SmsService,
  ) {}

  private async issue(user: User) {
    if (user.banned) throw new ForbiddenException('账号已被封禁，请联系客服');
    user.lastActiveAt = new Date();
    await this.users.update(user.id, { lastActiveAt: user.lastActiveAt });
    const token = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { token, user };
  }

  /** 小程序：wx.login → code → openid */
  async loginByWechat(code: string, profile: { nickname?: string; avatar?: string }) {
    const { openid, unionid } = await this.wechat.code2Session(code);
    let user = await this.users.findOne({ where: { openid } });
    if (!user && unionid) user = await this.users.findOne({ where: { unionid } });
    if (!user) {
      user = this.users.create({ openid, unionid: unionid ?? null, nickname: profile.nickname ?? '酒友', avatar: profile.avatar ?? '' });
    } else {
      user.openid = openid;
      if (unionid) user.unionid = unionid;
    }
    return this.issue(await this.users.save(user));
  }

  sendSms(phone: string) {
    return this.sms.send(phone).then((devCode) => ({ sent: true, devCode }));
  }

  /** APP / H5：手机号 + 验证码 */
  async loginBySms(phone: string, code: string) {
    await this.sms.verify(phone, code);
    let user = await this.users.findOne({ where: { phone } });
    if (!user) user = await this.users.save(this.users.create({ phone, nickname: `酒友${phone.slice(-4)}`, ...(this.sms.isTest(phone) && { nickname: '测试管理员', role: UserRole.ADMIN, adminRole: AdminRole.SUPER }) }));
    return this.issue(user);
  }

  async refresh(userId: number) {
    return this.issue(await this.users.findOneByOrFail({ id: userId }));
  }
}
