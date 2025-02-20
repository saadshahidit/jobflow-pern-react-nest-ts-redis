import 'dotenv/config';
import { app } from './app';
import { startEmailWorker } from './workers/email.worker';
import { startExportWorker } from './workers/export.worker';
import { startTransformWorker } from './workers/transform.worker';
import { prisma } from './lib/prisma';
import { redis } from './lib/redis';
import { config } from './config';

async function main() {
  // Start BullMQ workers
  startEmailWorker();
  startExportWorker();
  startTransformWorker();

  // Start HTTP server
  app.listen(config.port, () => {
    console.log(`[Server] Running on http://localhost:${config.port}/api`);
    console.log(`[Server] Environment: ${config.nodeEnv}`);
  });
}

process.on('SIGTERM', async () => {
  console.log('[Server] Shutting down...');
  await prisma.$disconnect();
  redis.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('[Server] Shutting down...');
  await prisma.$disconnect();
  redis.disconnect();
  process.exit(0);
});

main().catch((err) => {
  console.error('[Server] Fatal error:', err);
  process.exit(1);
});
