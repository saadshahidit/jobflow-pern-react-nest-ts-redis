import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '../api/jobs';
import { JobStatus, JobType } from '../types';

export function useJobStats() {
  return useQuery({
    queryKey: ['jobs', 'stats'],
    queryFn: jobsApi.getStats,
    refetchInterval: 5000,
  });
}

export function useQueueStats() {
  return useQuery({
    queryKey: ['queues', 'stats'],
    queryFn: jobsApi.getQueueStats,
    refetchInterval: 5000,
  });
}

export function useJobs(params?: { status?: JobStatus; type?: JobType; page?: number }) {
  return useQuery({
    queryKey: ['jobs', params],
    queryFn: () => jobsApi.getAll(params),
    refetchInterval: 5000,
  });
}

export function useJob(id: string) {
  return useQuery({
    queryKey: ['job', id],
    queryFn: () => jobsApi.getOne(id),
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'PENDING' || status === 'PROCESSING' ? 3000 : false;
    },
    enabled: !!id,
  });
}

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: jobsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['jobs'] });
    },
  });
}
