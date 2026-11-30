import { ICacheService } from '@application/interfaces/ICacheService';
import { ISessionService } from '@application/interfaces/ISessionService';

/**
 * Tracks active user sessions in ICacheService (Redis or In-Memory) and enforces
 * a configurable concurrent-session cap to discourage account sharing (§17).
 * When the cap is exceeded, the oldest session is evicted.
 */
export class RedisSessionService implements ISessionService {
  constructor(
    private readonly cache: ICacheService,
    private readonly maxConcurrentSessions: number,
  ) {}

  private listKey(userId: string): string {
    return `auth:sessions:${userId}`;
  }

  private sessionKey(userId: string, sessionId: string): string {
    return `auth:session:${userId}:${sessionId}`;
  }

  async registerSession(userId: string, sessionId: string, ttlSeconds: number): Promise<void> {
    const activeIds = await this.listUserSessions(userId);
    const filtered = activeIds.filter((id) => id !== sessionId);
    filtered.push(sessionId);

    while (this.maxConcurrentSessions > 0 && filtered.length > this.maxConcurrentSessions) {
      const evicted = filtered.shift();
      if (evicted) {
        await this.cache.del(this.sessionKey(userId, evicted));
      }
    }

    await this.cache.set(this.sessionKey(userId, sessionId), '1', ttlSeconds);
    await this.cache.set(this.listKey(userId), JSON.stringify(filtered), ttlSeconds);
  }

  async isSessionActive(userId: string, sessionId: string): Promise<boolean> {
    return this.cache.exists(this.sessionKey(userId, sessionId));
  }

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    await this.cache.del(this.sessionKey(userId, sessionId));
    const remaining = (await this.listUserSessions(userId)).filter((id) => id !== sessionId);
    await this.cache.set(this.listKey(userId), JSON.stringify(remaining));
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    const activeIds = await this.listUserSessions(userId);
    await Promise.all(activeIds.map((id) => this.cache.del(this.sessionKey(userId, id))));
    await this.cache.del(this.listKey(userId));
  }

  async listUserSessions(userId: string): Promise<string[]> {
    const raw = await this.cache.get(this.listKey(userId));
    if (!raw) return [];
    let ids: string[];
    try {
      ids = JSON.parse(raw) as string[];
    } catch {
      return [];
    }

    const active: string[] = [];
    for (const id of ids) {
      if (await this.cache.exists(this.sessionKey(userId, id))) {
        active.push(id);
      }
    }
    return active;
  }
}
