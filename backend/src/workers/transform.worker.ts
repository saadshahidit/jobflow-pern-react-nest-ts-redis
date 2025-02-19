import { Worker, Job } from 'bullmq';
import { redisConnection, redis } from '../lib/redis';
import { prisma } from '../lib/prisma';

interface TransformJobData {
  jobId: string;
  operation: 'uppercase' | 'lowercase' | 'reverse' | 'trim';
  input: string;
}

const STATUS_TTL = 600;

function applyTransform(operation: TransformJobData['operation'], input: string): string {
  switch (operation) {
    case 'uppercase':
      return input.toUpperCase();
    case 'lowercase':
      return input.toLowerCase();
    case 'reverse':
      return input.split('').reverse().join('');
    case 'trim':
      return input.trim();
    default:
      return input;
  }
}

export function startTransformWorker() {
  const worker = new Worker<TransformJobData>(
    'transform',
    async (job: Job<TransformJobData>) => {
      const { jobId } = job.data;
      console.log(`[TransformWorker] Processing ${jobId}`);

      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'PROCESSING', attempts: { increment: 1 } },
      });
      await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'PROCESSING');

      // Simulate processing time
      await new Promise((r) => setTimeout(r, 1000 + Math.random() * 2000));

      const output = applyTransform(job.data.operation, job.data.input);

      const result = {
        operation: job.data.operation,
        inputLength: job.data.input.length,
        output,
        processedAt: new Date().toISOString(),
      };

      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'COMPLETED', result, completedAt: new Date() },
      });
      await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'COMPLETED');

      console.log(`[TransformWorker] Completed ${jobId}`);
      return result;
    },
    { connection: redisConnection },
  );

  worker.on('failed', async (job, err) => {
    if (!job) return;
    const { jobId } = job.data;
    console.error(`[TransformWorker] Failed ${jobId}:`, err.message);
    await prisma.job.update({
      where: { id: jobId },
      data: { status: 'FAILED', error: err.message },
    });
    await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'FAILED');
  });

  console.log('[TransformWorker] Started');
  return worker;
}
