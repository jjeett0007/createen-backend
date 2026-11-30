import { ICacheService } from '@application/interfaces/ICacheService';

interface CacheEntry {
  value: string;
  expiresAt: number | null;
}

interface SetEntry {
  members: Set<string>;
  expiresAt: number | null;
}

/**
 * In-memory ICacheService implementation with TTL support for local dev
 * and isolated unit tests.
 */
export class InMemoryCacheService implements ICacheService {
  private readonly store = new Map<string, CacheEntry>();
  private readonly sets = new Map<string, SetEntry>();

  private isExpired(expiresAt: number | null): boolean {
    return expiresAt !== null && Date.now() >= expiresAt;
  }

  private computeExpiry(ttlSeconds?: number): number | null {
    return ttlSeconds !== undefined && ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
  }

  async get(key: string): Promise<string | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (this.isExpired(entry.expiresAt)) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    this.store.set(key, { value, expiresAt: this.computeExpiry(ttlSeconds) });
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
    this.sets.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.get(key)) !== null;
  }

  async incr(key: string, ttlSeconds?: number): Promise<number> {
    const current = await this.get(key);
    const next = (current ? Number(current) : 0) + 1;
    const existing = this.store.get(key);
    const expiresAt = existing && !this.isExpired(existing.expiresAt)
      ? existing.expiresAt
      : this.computeExpiry(ttlSeconds);

    this.store.set(key, { value: String(next), expiresAt });
    return next;
  }

  async sadd(key: string, member: string, ttlSeconds?: number): Promise<void> {
    let entry = this.sets.get(key);
    if (!entry || this.isExpired(entry.expiresAt)) {
      entry = { members: new Set<string>(), expiresAt: this.computeExpiry(ttlSeconds) };
      this.sets.set(key, entry);
    } else if (ttlSeconds !== undefined) {
      entry.expiresAt = this.computeExpiry(ttlSeconds);
    }
    entry.members.add(member);
  }

  async srem(key: string, member: string): Promise<void> {
    const entry = this.sets.get(key);
    if (!entry) return;
    entry.members.delete(member);
  }

  async smembers(key: string): Promise<string[]> {
    const entry = this.sets.get(key);
    if (!entry) return [];
    if (this.isExpired(entry.expiresAt)) {
      this.sets.delete(key);
      return [];
    }
    return Array.from(entry.members);
  }

  async ping(): Promise<boolean> {
    return true;
  }

  async disconnect(): Promise<void> {
    this.store.clear();
    this.sets.clear();
  }
}
