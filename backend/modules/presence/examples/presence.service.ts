import type { Redis } from 'ioredis';

const TTL_SECONDS = 60;
const OFFLINE_GRACE_MS = 10_000;

export class PresenceService {
  constructor(
    private readonly redis: Redis,
    private readonly publish: (userId: string, status: 'online' | 'offline') => Promise<void>,
  ) {}

  async connected(userId: string, socketId: string): Promise<void> {
    const key = `presence:${userId}`;
    const [[, added]] = (await this.redis.multi().sadd(key, socketId).expire(key, TTL_SECONDS).exec()) as [[null, number]];
    if (added === 1 && (await this.redis.scard(key)) === 1) await this.publish(userId, 'online');
  }

  /** Called on every heartbeat (every ~25 s). */
  async heartbeat(userId: string): Promise<void> {
    await this.redis.expire(`presence:${userId}`, TTL_SECONDS);
  }

  async disconnected(userId: string, socketId: string): Promise<void> {
    const key = `presence:${userId}`;
    await this.redis.srem(key, socketId);
    setTimeout(async () => {
      // Still no socket after the grace period: really offline.
      if ((await this.redis.scard(key)) === 0) await this.publish(userId, 'offline');
    }, OFFLINE_GRACE_MS);
  }

  async isOnline(userIds: string[]): Promise<Record<string, boolean>> {
    const pipeline = this.redis.pipeline();
    for (const id of userIds) pipeline.exists(`presence:${id}`);
    const results = (await pipeline.exec()) ?? [];
    return Object.fromEntries(userIds.map((id, i) => [id, results[i]?.[1] === 1]));
  }
}
