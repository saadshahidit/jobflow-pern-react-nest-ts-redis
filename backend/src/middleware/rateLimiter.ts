import { Response, NextFunction } from 'express';
import { redis } from '../lib/redis';
import { AuthRequest } from '../types';

const WINDOW_SECONDS = 60;
const MAX_JOBS_PER_WINDOW = 20;

export async function jobRateLimiter(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const userId = req.user?.id;
  if (!userId) return next();

  const key = `rate:jobs:${userId}`;

  const count = await redis.incr(key);

  if (count === 1) {
    await redis.expire(key, WINDOW_SECONDS);
  }

  if (count > MAX_JOBS_PER_WINDOW) {
    const ttl = await redis.ttl(key);
    return res.status(429).json({
      message: `Rate limit exceeded. Max ${MAX_JOBS_PER_WINDOW} jobs per minute.`,
      retryAfter: ttl,
    });
  }

  next();
}
