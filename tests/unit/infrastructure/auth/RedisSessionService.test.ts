import { InMemoryCacheService } from '@infrastructure/cache/InMemoryCacheService';
import { RedisSessionService } from '@infrastructure/auth/RedisSessionService';

describe('RedisSessionService (§17 concurrent-session limit)', () => {
  it('enforces max concurrent sessions by evicting the oldest session', async () => {
    const cache = new InMemoryCacheService();
    const sessions = new RedisSessionService(cache, 2);

    await sessions.registerSession('user-1', 's1', 3600);
    await sessions.registerSession('user-1', 's2', 3600);
    expect(await sessions.isSessionActive('user-1', 's1')).toBe(true);
    expect(await sessions.isSessionActive('user-1', 's2')).toBe(true);

    // Registering a 3rd session evicts s1
    await sessions.registerSession('user-1', 's3', 3600);
    expect(await sessions.isSessionActive('user-1', 's1')).toBe(false);
    expect(await sessions.isSessionActive('user-1', 's2')).toBe(true);
    expect(await sessions.isSessionActive('user-1', 's3')).toBe(true);

    await sessions.revokeAllUserSessions('user-1');
    expect(await sessions.isSessionActive('user-1', 's2')).toBe(false);
    expect(await sessions.isSessionActive('user-1', 's3')).toBe(false);
  });
});
