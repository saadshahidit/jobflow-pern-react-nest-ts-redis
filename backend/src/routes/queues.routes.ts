import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { emailQueue, exportQueue, transformQueue } from '../lib/bullmq';

export const queuesRouter = Router();

queuesRouter.use(authenticate);

queuesRouter.get('/stats', async (_req, res, next) => {
  try {
    const [emailCounts, exportCounts, transformCounts] = await Promise.all([
      emailQueue.getJobCounts('active', 'waiting', 'completed', 'failed', 'delayed'),
      exportQueue.getJobCounts('active', 'waiting', 'completed', 'failed', 'delayed'),
      transformQueue.getJobCounts('active', 'waiting', 'completed', 'failed', 'delayed'),
    ]);

    res.json({
      queues: {
        email: emailCounts,
        export: exportCounts,
        transform: transformCounts,
      },
    });
  } catch (err) {
    next(err);
  }
});
