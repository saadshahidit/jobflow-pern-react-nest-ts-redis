export type JobType = 'EMAIL' | 'EXPORT' | 'TRANSFORM';
export type JobStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface Job {
  id: string;
  type: JobType;
  status: JobStatus;
  payload: Record<string, unknown>;
  result: Record<string, unknown> | null;
  error: string | null;
  attempts: number;
  userId: string;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface JobStats {
  total: number;
  PENDING: number;
  PROCESSING: number;
  COMPLETED: number;
  FAILED: number;
}

export interface PaginatedJobs {
  jobs: Job[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}
