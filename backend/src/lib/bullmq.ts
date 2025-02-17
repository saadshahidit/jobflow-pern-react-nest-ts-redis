import { Queue } from 'bullmq';
import { redisConnection } from './redis';

const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
  removeOnComplete: { count: 500 },
  removeOnFail: { count: 200 },
};

export const emailQueue = new Queue('email', {
  connection: redisConnection,
  defaultJobOptions,
});

export const exportQueue = new Queue('export', {
  connection: redisConnection,
  defaultJobOptions,
});

export const transformQueue = new Queue('transform', {
  connection: redisConnection,
  defaultJobOptions,
});
