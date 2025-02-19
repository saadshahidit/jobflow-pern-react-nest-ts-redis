import { Worker, Job } from 'bullmq';
import { redisConnection, redis } from '../lib/redis';
import { prisma } from '../lib/prisma';

interface ExportJobData {
  jobId: string;
  format: 'csv' | 'json' | 'xlsx';
  resource: string;
  filters?: Record<string, any>;
}

const STATUS_TTL = 600;

export function startExportWorker() {
  const worker = new Worker<ExportJobData>(
    'export',
    async (job: Job<ExportJobData>) => {
      const { jobId } = job.data;
      console.log(`[ExportWorker] Processing ${jobId}`);

      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'PROCESSING', attempts: { increment: 1 } },
      });
      await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'PROCESSING');

      // Simulate export generation time
      await new Promise((r) => setTimeout(r, 3000 + Math.random() * 4000));

      const rowCount = Math.floor(Math.random() * 10000) + 100;
      const result = {
        format: job.data.format,
        resource: job.data.resource,
        rowCount,
        filePath: `/exports/${jobId}.${job.data.format}`,
        generatedAt: new Date().toISOString(),
      };

      await prisma.job.update({
        where: { id: jobId },
        data: { status: 'COMPLETED', result, completedAt: new Date() },
      });
      await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'COMPLETED');

      console.log(`[ExportWorker] Completed ${jobId}`);
      return result;
    },
    { connection: redisConnection },
  );

  worker.on('failed', async (job, err) => {
    if (!job) return;
    const { jobId } = job.data;
    console.error(`[ExportWorker] Failed ${jobId}:`, err.message);
    await prisma.job.update({
      where: { id: jobId },
      data: { status: 'FAILED', error: err.message },
    });
    await redis.setex(`job:${jobId}:status`, STATUS_TTL, 'FAILED');
  });

  console.log('[ExportWorker] Started');
  return worker;
}
