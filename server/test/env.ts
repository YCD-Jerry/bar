/**
 * 测试环境变量，必须在 AppModule 之前引入。
 *   默认           内存 SQLite + 内存缓存，不需要任何外部服务
 *   E2E_DB=mysql   真实 MySQL + Redis。会清空所连的库，所以库名必须以 _test 结尾。
 *                  用 E2E_DB_HOST / E2E_DB_PORT / E2E_REDIS_URL 等指定地址
 */
import { INestApplication } from '@nestjs/common';
import Redis from 'ioredis';
import { DataSource } from 'typeorm';

export const isMysql = process.env.E2E_DB === 'mysql';
const e = process.env;
if (isMysql) {
  e.DB_TYPE = 'mysql';
  e.DB_HOST = e.E2E_DB_HOST ?? '127.0.0.1';
  e.DB_PORT = e.E2E_DB_PORT ?? '3306';
  e.DB_USER = e.E2E_DB_USER ?? 'zuju';
  e.DB_PASSWORD = e.E2E_DB_PASSWORD ?? 'zuju_dev_pwd';
  e.DB_NAME = e.E2E_DB_NAME ?? 'zuju_test';
  e.DB_SYNC = 'true';
  e.DB_ALLOW_PUBLIC_KEY_RETRIEVAL = 'true';
  e.REDIS_URL = e.E2E_REDIS_URL ?? 'redis://127.0.0.1:6379/15';
  if (!e.DB_NAME.endsWith('_test')) throw new Error('测试会清空数据库，库名必须以 _test 结尾');
} else {
  e.DB_TYPE = 'better-sqlite3';
  e.DB_NAME = ':memory:';
  e.REDIS_URL = '';
}
e.PAY_PROVIDER = 'mock';
e.NODE_ENV = 'test';

/** 每组测试开始前重建表；Redis 只删除本项目用到的键 */
export async function resetStores(app: INestApplication) {
  if (!isMysql) return;
  await app.get(DataSource).synchronize(true);
  const redis = new Redis(e.REDIS_URL!);
  for (const prefix of ['sms:', 'track:', 'active:', 'game:', 'cron:', 'pickup:']) {
    const keys = await redis.keys(`${prefix}*`);
    if (keys.length) await redis.del(...keys);
  }
  await redis.quit();
}
