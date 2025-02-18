import { Router } from 'express';
import { JobType, JobStatus } from '@prisma/client';
import { authenticate } from '../middleware/auth';
import { jobRateLimiter } from '../middleware/rateLimiter';
import { jobsService } from '../services/jobs.service';
import { AuthRequest } from '../types';

export const jobsRouter = Router();

jobsRouter.use(authenticate);

jobsRouter.get('/stats', async (req: AuthRequest, res, next) => {
  try {
    const stats = await jobsService.getStats(req.user!.id);
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

jobsRouter.get('/', async (req: AuthRequest, res, next) => {
  try {
    const { status, type, page, limit } = req.query;

    const result = await jobsService.findAll({
      userId: req.user!.id,
      status: status as JobStatus | undefined,
      type: type as JobType | undefined,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20,
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

jobsRouter.post('/', jobRateLimiter, async (req: AuthRequest, res, next) => {
  try {
    const { type, payload } = req.body;

    if (!type || !payload) {
      return res.status(400).json({ message: 'type and payload are required' });
    }

    const validTypes: JobType[] = ['EMAIL', 'EXPORT', 'TRANSFORM'];
    if (!validTypes.includes(type)) {
      return res
        .status(400)
        .json({ message: `Invalid job type. Must be one of: ${validTypes.join(', ')}` });
    }

    if (typeof payload !== 'object' || Array.isArray(payload)) {
      return res.status(400).json({ message: 'payload must be a JSON object' });
    }

    const job = await jobsService.create({
      type: type as JobType,
      payload,
      userId: req.user!.id,
    });

    res.status(201).json(job);
  } catch (err) {
    next(err);
  }
});

jobsRouter.get('/:id', async (req: AuthRequest, res, next) => {
  try {
    const job = await jobsService.findOne(req.params.id, req.user!.id);
    res.json(job);
  } catch (err) {
    next(err);
  }
});
