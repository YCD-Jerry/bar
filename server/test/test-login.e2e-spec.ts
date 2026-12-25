import { auth, boot } from './harness';
import configuration from '../src/config/configuration';

const PHONE = '1'.repeat(11);
const CODE = '1'.repeat(6);
const setEnv = (phone: string, code: string) => Object.assign(process.env, { TEST_LOGIN_PHONE: phone, TEST_LOGIN_CODE: code });
afterEach(() => setEnv('', ''));

describe('测试管理员账号', () => {
  it('默认关闭：这个号码登录不了', async () => {
    const t = await boot();
    await t.http.post('/api/auth/sms/send').send({ phone: PHONE }).expect(400);
    await t.http.post('/api/auth/sms/login').send({ phone: PHONE, code: CODE }).expect(400);
    await t.app.close();
  });

  it('打开后：固定验证码能反复登录，是超级管理员，也能当普通用户；验证码不对进不去', async () => {
    setEnv(PHONE, CODE);
    const t = await boot();
    await t.http.post('/api/auth/sms/login').send({ phone: PHONE, code: '000000' }).expect(400);
    for (let i = 0; i < 2; i++) {
      const { body } = await t.http.post('/api/auth/sms/login').send({ phone: PHONE, code: CODE }).expect(201);
      expect(body.data.user).toMatchObject({ phone: PHONE, role: 'admin', adminRole: 'super' });
      await t.http.get('/api/admin/me').set(auth(body.data.token)).expect(200);
      await t.http.get('/api/orders').set(auth(body.data.token)).expect(200);
    }
    // 其他号码照旧走短信验证码
    await t.http.post('/api/auth/sms/login').send({ phone: '13600009999', code: CODE }).expect(400);
    await t.http.post('/api/auth/sms/send').send({ phone: '12345678901' }).expect(400);
    await t.app.close();
  });

  it('正式环境配了就拒绝启动', () => {
    setEnv(PHONE, CODE);
    const env = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    expect(() => configuration()).toThrow('正式环境不能配置');
    process.env.NODE_ENV = env;
  });
});
