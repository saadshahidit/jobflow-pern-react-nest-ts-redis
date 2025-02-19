import { Worker, Job } from 'bullmq';
import { redisConnection, redis } from '../lib/redis';
import { prisma } from '../lib/prisma';

interface EmailJobData {
  jobId: string;
  to: string;
  subject: string;
  body: string;
}

const STATUS_TTL = 600;

export function startEmailWorker() {
  const worker = new Worker<EmailJobData>(
    'email',
    async (job: Job<EmailJobData>) => {
      const { jobId } = job.data;
      console.log(`[EmailWorker] Processing ${jobId}`);

      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'PROCESSING', attempts: { increment: 1 } },
      });
      await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'PROCESSING');

      // Simulate email delivery latency
      await new Promise((r) => setTimeout(r, 2000 + Math.random() * 3000));

      const result = {
        sent: true,
        to: job.data.to,
        subject: job.data.subject,
        sentAt: new Date().toISOString(),
      };

      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'COMPLETED', result, completedAt: new Date() },
      });
      await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'COMPLETED');

      console.log(`[EmailWorker] Completed ${jobId}`);
      return result;
    },
    { connection: redisConnection },
  );

  worker.on('failed', async (job, err) => {
    if (!job) return;
    const { jobId } = job.data;
    console.error(`[EmailWorker] Failed ${jobId}:`, err.message);
    await prisma.job.update({
      where: { id: jobId },
      data: { status: 'FAILED', error: err.message },
    });
    await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'FAILED');
  });

  console.log('[EmailWorker] Started');
  return worker;
}
