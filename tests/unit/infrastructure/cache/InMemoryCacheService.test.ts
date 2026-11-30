import { InMemoryCacheService } from '@infrastructure/cache/InMemoryCacheService';

describe('InMemoryCacheService', () => {
  it('stores, reads, and deletes values', async () => {
    const cache = new InMemoryCacheService();
    await cache.set('key-1', 'val-1');

    expect(await cache.exists('key-1')).toBe(true);
    expect(await cache.get('key-1')).toBe('val-1');

    await cache.del('key-1');
    expect(await cache.exists('key-1')).toBe(false);
    expect(await cache.get('key-1')).toBeNull();
  });

  it('increments counters and manages sets for concurrent sessions', async () => {
    const cache = new InMemoryCacheService();

    expect(await cache.incr('rate:ip1', 60)).toBe(1);
    expect(await cache.incr('rate:ip1', 60)).toBe(2);

    await cache.sadd('sessions:u1', 'sess-a', 60);
    await cache.sadd('sessions:u1', 'sess-b', 60);
    expect(await cache.smembers('sessions:u1')).toEqual(['sess-a', 'sess-b']);

    await cache.srem('sessions:u1', 'sess-a');
    expect(await cache.smembers('sessions:u1')).toEqual(['sess-b']);
  });
});
