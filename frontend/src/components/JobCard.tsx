import { Job, JobStatus, JobType } from '../types';

const statusColors: Record<JobStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PROCESSING: 'bg-blue-100 text-blue-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
};

const typeColors: Record<JobType, string> = {
  EMAIL: 'bg-purple-100 text-purple-800',
  EXPORT: 'bg-orange-100 text-orange-800',
  TRANSFORM: 'bg-teal-100 text-teal-800',
};

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

interface JobCardProps {
  job: Job;
}

export default function JobCard({ job }: JobCardProps) {
  return (
    <div className="rounded-lg border border-slate-100 bg-white px-4 py-3 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`badge ${typeColors[job.type]}`}>{job.type}</span>
          <span className={`badge ${statusColors[job.status]}`}>{job.status}</span>
        </div>
        <span className="text-xs text-slate-400">{formatDate(job.createdAt)}</span>
      </div>

      <p className="mt-2 font-mono text-xs text-slate-400">
        {job.id.slice(0, 12)}...
      </p>

      {job.status === 'FAILED' && job.error && (
        <p className="mt-2 text-xs text-red-600">{job.error}</p>
      )}

      {job.status === 'PROCESSING' && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-blue-600">
          <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600" />
          Processing...
        </div>
      )}
    </div>
  );
}
