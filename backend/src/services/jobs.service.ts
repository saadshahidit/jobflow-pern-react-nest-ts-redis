import { JobType, JobStatus, Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { redis } from '../lib/redis';
import { emailQueue, exportQueue, transformQueue } from '../lib/bullmq';
import { ApiError } from '../types';

const STATUS_CACHE_TTL = 600;

interface CreateJobInput {
  type: JobType;
  payload: Record<string, any>;
  userId: string;
}

interface QueryJobsInput {
  userId: string;
  status?: JobStatus;
  type?: JobType;
  page?: number;
  limit?: number;
}

function getQueue(type: JobType) {
  const map = {
    EMAIL: emailQueue,
    EXPORT: exportQueue,
    TRANSFORM: transformQueue,
  };
  return map[type];
}

export const jobsService = {
  async create(input: CreateJobInput) {
    const job = await prisma.job.create({
      data: {
        type: input.type,
        status: 'PENDING',
        payload: input.payload as Prisma.InputJsonValue,
        userId: input.userId,
      },
    });

    const queue = getQueue(input.type);
    await queue.add(input.type.toLowerCase(), {
      jobId: job.id,
      ...input.payload,
    });

    await redis.setex(`job:${job.id}:status`, STATUS_CACHE_TTL, 'PENDING');

    return job;
  },

  async findAll(query: QueryJobsInput) {
    const { userId, status, type, page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;

    const where: Prisma.JobWhereInput = { userId };
    if (status) where.status = status;
    if (type) where.type = type;

    const [jobs, total] = await Promise.all([
      prisma.job.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.job.count({ where }),
    ]);

    return {
      jobs,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  },

  async findOne(id: string, userId: string) {
    const [cachedStatus, job] = await Promise.all([
      redis.get(`job:${id}:status`),
      prisma.job.findFirst({ where: { id, userId } }),
    ]);

    if (!job) {
      const err: ApiError = new Error('Job not found');
      err.status = 404;
      throw err;
    }

    return {
      ...job,
      status: (cachedStatus as JobStatus) || job.status,
    };
  },

  async getStats(userId: string) {
    const groups = await prisma.job.groupBy({
      by: ['status'],
      where: { userId },
      _count: true,
    });

    const counts: Record<string, number> = {
      PENDING: 0,
      PROCESSING: 0,
      COMPLETED: 0,
      FAILED: 0,
    };

    groups.forEach((g) => {
      counts[g.status] = g._count;
    });

    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    return { total, ...counts };
  },
};
