import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from "@nestjs/common";
import Redis from "ioredis";

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;

  onModuleInit() {
    const host = process.env.REDIS_HOST || "localhost";
    const port = parseInt(process.env.REDIS_PORT || "6379", 10);
    const password = process.env.REDIS_PASSWORD || undefined;

    try {
      this.client = new Redis({
        host,
        port,
        password,
        lazyConnect: true,
        maxRetriesPerRequest: 1,
        retryStrategy: (times) => {
          if (times > 3) {
            this.logger.warn("Redis unavailable. Operating in degraded in-memory mode.");
            return null; // Stop retrying
          }
          return Math.min(times * 200, 1000);
        },
      });

      this.client.connect().then(() => {
        this.logger.log(`✅ Connected to Redis cache at ${host}:${port}`);
      }).catch((err) => {
        this.logger.warn(`Redis connection failed: ${err.message}. Cache features will bypass.`);
      });
    } catch (e: any) {
      this.logger.warn(`Redis initialization failed: ${e.message}`);
    }
  }

  onModuleDestroy() {
    if (this.client) {
      this.client.disconnect();
    }
  }

  getClient(): Redis | null {
    return this.client;
  }

  async get(key: string): Promise<string | null> {
    if (!this.client || this.client.status !== "ready") return null;
    try {
      return await this.client.get(key);
    } catch {
      return null;
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (!this.client || this.client.status !== "ready") return;
    try {
      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, value);
      } else {
        await this.client.set(key, value);
      }
    } catch (error: any) {
      this.logger.warn(`Redis set failed for key ${key}: ${error.message}`);
    }
  }

  async del(key: string): Promise<void> {
    if (!this.client || this.client.status !== "ready") return;
    try {
      await this.client.del(key);
    } catch (error: any) {
      this.logger.warn(`Redis del failed for key ${key}: ${error.message}`);
    }
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    if (!this.client || this.client.status !== "ready") return 1;
    try {
      const val = await this.client.incr(key);
      if (val === 1 && ttlSeconds) {
        await this.client.expire(key, ttlSeconds);
      }
      return val;
    } catch {
      return 1;
    }
  }
}
