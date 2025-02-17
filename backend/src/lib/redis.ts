import Redis from 'ioredis';
import { config } from '../config';

export const redisConnection = {
  host: config.redis.host,
  port: config.redis.port,
};

export const redis = new Redis(redisConnection);

redis.on('connect', () => console.log('[Redis] Connected'));
redis.on('error', (err) => console.error('[Redis] Error:', err.message));
