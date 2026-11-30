/**
 * Port for distributed caching, rate-limiting counters, and session sets.
 * Implemented by RedisCacheService in production and InMemoryCacheService
 * for zero-dependency local dev and unit tests.
 */
export interface ICacheService {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  incr(key: string, ttlSeconds?: number): Promise<number>;
  sadd(key: string, member: string, ttlSeconds?: number): Promise<void>;
  srem(key: string, member: string): Promise<void>;
  smembers(key: string): Promise<string[]>;
  ping(): Promise<boolean>;
  disconnect(): Promise<void>;
}
