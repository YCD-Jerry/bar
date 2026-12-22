import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/**
 * 简单 KV 缓存：配置了 REDIS_URL 用 Redis，否则退化为进程内存（仅限本地开发/单机 Demo）。
 * 用途：短信验证码、限流、定时任务分布式锁。
 */
@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private redis?: Redis;
  private mem = new Map<string, { v: string; exp: number }>();

  constructor(config: ConfigService) {
    const url = config.get<string>('redisUrl');
    if (url) {
      this.redis = new Redis(url, { lazyConnect: false, maxRetriesPerRequest: 2 });
      this.redis.on('error', (e) => this.logger.warn(`Redis error: ${e.message}`));
    } else {
      this.logger.warn('未配置 REDIS_URL，使用内存缓存（不可多实例部署）');
    }
  }

  async get(key: string): Promise<string | null> {
    if (this.redis) return this.redis.get(key);
    const hit = this.mem.get(key);
    if (!hit || hit.exp < Date.now()) return null;
    return hit.v;
  }

  async set(key: string, value: string, ttlSec: number): Promise<void> {
    if (this.redis) {
      await this.redis.set(key, value, 'EX', ttlSec);
      return;
    }
    this.mem.set(key, { v: value, exp: Date.now() + ttlSec * 1000 });
  }

  async del(key: string): Promise<void> {
    if (this.redis) await this.redis.del(key);
    else this.mem.delete(key);
  }

  /** 计数器：原子加减，第一次写入时开始计时 */
  async incr(key: string, by: number, ttlSec: number): Promise<number> {
    if (this.redis) {
      const n = await this.redis.incrby(key, by);
      if (n === by || (await this.redis.ttl(key)) < 0) await this.redis.expire(key, ttlSec);
      return n;
    }
    const hit = this.mem.get(key);
    const live = hit && hit.exp >= Date.now() ? hit : { v: '0', exp: Date.now() + ttlSec * 1000 };
    const n = Number(live.v) + by;
    this.mem.set(key, { v: String(n), exp: live.exp });
    return n;
  }

  /** 抢锁（SET NX），用于多实例下定时任务只跑一份 */
  async tryLock(key: string, ttlSec: number): Promise<boolean> {
    if (this.redis) return (await this.redis.set(key, '1', 'EX', ttlSec, 'NX')) === 'OK';
    if (await this.get(key)) return false;
    await this.set(key, '1', ttlSec);
    return true;
  }

  async onModuleDestroy() {
    await this.redis?.quit().catch(() => undefined);
  }
}
