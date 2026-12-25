import './env';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/bootstrap';
import { Bar, Party } from '../src/entities';
import { resetStores } from './env';

/** 发局必填的到店信息 */
export const arrival = (startAt: string) => ({ slots: [startAt], meetPoint: '正门内服务台旁', contactPhone: '13800001111' });
export const auth = (t: string) => ({ Authorization: `Bearer ${t}` });

/** 起一个完整应用，并提供登录、发局、报名付款等快捷操作 */
export async function boot() {
  const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app: INestApplication = setupApp(mod.createNestApplication());
  await app.init();
  await resetStores(app);
  const http = request(app.getHttpServer());
  const ds = app.get(DataSource);
  let n = 0;

  const login = async () => {
    const phone = `1360000${String(1000 + n++)}`;
    const sent = await http.post('/api/auth/sms/send').send({ phone }).expect(201);
    const res = await http.post('/api/auth/sms/login').send({ phone, code: sent.body.data.devCode }).expect(201);
    return res.body.data as { token: string; user: { id: number } };
  };
  const organizer = async () => {
    const bar = await ds.getRepository(Bar).save({ name: '测试酒吧', lat: 31.2, lng: 121.4, partnered: true });
    const { token } = await login();
    await http.post('/api/organizer/apply').set(auth(token)).send({ barId: bar.id, realName: '张三' }).expect(201);
    return (await http.post('/api/auth/refresh').set(auth(token)).expect(201)).body.data.token as string;
  };
  const party = async (org: string, minPeople = 1, maxPeople = 5) => {
    const startAt = new Date(Math.floor(Date.now() / 1000) * 1000 + 5 * 3600_000).toISOString(); // MySQL 的 datetime 只存到秒
    const res = await http.post('/api/organizer/parties').set(auth(org)).send({ title: '测试局', minPeople, maxPeople, tableCost: 30000, startAt, ...arrival(startAt) }).expect(201);
    return res.body.data as Party;
  };
  const join = async (token: string, partyId: number) =>
    (await http.post('/api/orders').set(auth(token)).send({ partyId }).expect(201)).body.data.orderNo as string;
  const pay = (token: string, no: string) => http.post(`/api/payments/mock/confirm/${no}`).set(auth(token)).expect(201);

  return { app, http, ds, login, organizer, party, join, pay };
}
