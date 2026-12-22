/**
 * 开发数据：npm run seed
 * 酒吧名称为示例虚构数据，坐标为上海各区大致位置（GCJ-02）。正式数据请由运营在后台录入。
 */
import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from '../app.module';
import { Bar, Organizer, Party, User } from '../entities';
import { OrganizerStatus, PartyStatus, UserRole } from '../common/enums';
import { AdminRole } from '../common/permissions';

const BARS: Partial<Bar>[] = [
  { name: '示例·巨鹿路清吧', district: '静安', address: '巨鹿路 xx 号', lat: 31.2196, lng: 121.4502, tags: ['清吧', '精酿'], avgPrice: 15000, openHours: '19:00-02:00', partnered: true },
  { name: '示例·外滩夜店', district: '黄浦', address: '中山东一路 xx 号', lat: 31.2397, lng: 121.4906, tags: ['夜店', '电音'], avgPrice: 30000, openHours: '21:00-05:00', partnered: true },
  { name: '示例·永康路小酒馆', district: '徐汇', address: '永康路 xx 号', lat: 31.2078, lng: 121.4568, tags: ['清吧', '露天'], avgPrice: 12000, openHours: '17:00-01:00', partnered: false },
  { name: '示例·新天地 Livehouse', district: '黄浦', address: '马当路 xx 号', lat: 31.2184, lng: 121.4752, tags: ['Livehouse'], avgPrice: 20000, openHours: '20:00-02:00', partnered: true },
  { name: '示例·安福路 Whisky Bar', district: '徐汇', address: '安福路 xx 号', lat: 31.2152, lng: 121.4428, tags: ['威士忌', '清吧'], avgPrice: 25000, openHours: '19:00-02:00', partnered: false },
];

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error', 'warn'] });
  const ds = app.get(DataSource);
  if (await ds.getRepository(Bar).count()) {
    console.log('已有数据，跳过 seed');
    return app.close();
  }
  const bars = await ds.getRepository(Bar).save(BARS);
  await ds.getRepository(User).save({ phone: '13800000000', nickname: '平台管理员', role: UserRole.ADMIN, adminRole: AdminRole.SUPER });
  const orgUser = await ds.getRepository(User).save({ phone: '13900000000', nickname: '示例营销', role: UserRole.ORGANIZER });
  const org = await ds.getRepository(Organizer).save({ userId: orgUser.id, barId: bars[1].id, realName: '王营销', wechatId: 'demo', status: OrganizerStatus.APPROVED });

  const tonight = new Date();
  tonight.setHours(22, 0, 0, 0);
  if (tonight.getTime() < Date.now() + 3 * 3600_000) tonight.setDate(tonight.getDate() + 1);
  const nextWeek = new Date(tonight.getTime() + 6 * 86_400_000);
  const around = (d: Date) => [0, 60, 120].map((m) => new Date(d.getTime() + m * 60_000).toISOString());
  await ds.getRepository(Party).save([
    { organizerId: org.id, barId: bars[1].id, title: '周末电音卡座 · 6 缺 4', tableType: '卡座', tableCost: 100000, userPrice: 13800, organizerPrice: 10000, minPeople: 6, maxPeople: 10, startAt: tonight, slots: around(tonight), meetPoint: '正门内服务台旁', contactWechat: 'demo', deadlineAt: new Date(tonight.getTime() - 2 * 3600_000), status: PartyStatus.OPEN, description: '含 1 瓶洋酒 + 果盘，男女不限' },
    { organizerId: org.id, barId: bars[1].id, title: '下周五生日局', tableType: '卡座', tableCost: 150000, userPrice: 13800, organizerPrice: 10000, minPeople: 8, maxPeople: 12, startAt: nextWeek, slots: around(nextWeek), meetPoint: '正门内服务台旁', contactWechat: 'demo', deadlineAt: new Date(tonight.getTime() + 6 * 86_400_000 - 2 * 3600_000), status: PartyStatus.OPEN, description: '寿星请客蛋糕～' },
  ]);
  console.log('Seed 完成：管理员 13800000000，组局人 13900000000（开发环境短信验证码见接口返回 devCode）');
  await app.close();
}
main();
