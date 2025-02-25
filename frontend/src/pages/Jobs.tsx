import { useState } from 'react';
import { JobStatus, JobType } from '../types';
import { useJobs } from '../hooks/useJobs';
import JobCard from '../components/JobCard';
import JobForm from '../components/JobForm';

const STATUS_OPTIONS: Array<{ value: JobStatus | ''; label: string }> = [
  { value: '', label: 'All statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'FAILED', label: 'Failed' },
];

const TYPE_OPTIONS: Array<{ value: JobType | ''; label: string }> = [
  { value: '', label: 'All types' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'EXPORT', label: 'Export' },
  { value: 'TRANSFORM', label: 'Transform' },
];

export default function Jobs() {
  const [statusFilter, setStatusFilter] = useState<JobStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<JobType | ''>('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading } = useJobs({
    status: statusFilter || undefined,
    type: typeFilter || undefined,
    page,
  });

  const handleFormSuccess = () => {
    setShowForm(false);
    setPage(1);
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Jobs</h1>
          <p className="mt-1 text-slate-500">Submit and monitor background jobs</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="btn-primary"
        >
          {showForm ? 'Cancel' : '+ New Job'}
        </button>
      </div>

      {/* Job Submission Form */}
      {showForm && (
        <div className="card mb-8 max-w-lg">
          <h2 className="mb-5 text-base font-semibold text-slate-900">Submit a Job</h2>
          <JobForm onSuccess={handleFormSuccess} />
        </div>
      )}

      {/* Filters */}
      <div className="mb-5 flex flex-wrap gap-3">
        <select
          className="input w-44"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value as JobStatus | ''); setPage(1); }}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        <select
          className="input w-40"
          value={typeFilter}
          onChange={(e) => { setTypeFilter(e.target.value as JobType | ''); setPage(1); }}
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {/* Job List */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      ) : data?.jobs.length ? (
        <>
          <div className="space-y-2">
            {data.jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>

          {/* Pagination */}
          {data.pages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              <button
                className="btn-secondary"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">
                Page {data.page} of {data.pages}
              </span>
              <button
                className="btn-secondary"
                onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                disabled={page === data.pages}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-400">
          No jobs found. Submit one using the button above.
        </div>
      )}
    </div>
  );
}
