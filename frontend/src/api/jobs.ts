import { apiClient } from './client';
import { Job, JobStats, JobType, JobStatus, PaginatedJobs, QueueStats } from '../types';

interface CreateJobInput {
  type: JobType;
  payload: Record<string, unknown>;
}

interface GetJobsParams {
  status?: JobStatus;
  type?: JobType;
  page?: number;
  limit?: number;
}

export const jobsApi = {
  create: (data: CreateJobInput) =>
    apiClient.post<Job>('/jobs', data).then((r) => r.data),

  getAll: (params?: GetJobsParams) =>
    apiClient.get<PaginatedJobs>('/jobs', { params }).then((r) => r.data),

  getOne: (id: string) =>
    apiClient.get<Job>(`/jobs/${id}`).then((r) => r.data),

  getStats: () =>
    apiClient.get<JobStats>('/jobs/stats').then((r) => r.data),

  getQueueStats: () =>
    apiClient.get<QueueStats>('/queues/stats').then((r) => r.data),
};
