import { Link } from 'react-router-dom';
import { Layers, Clock, Zap, CheckCircle, XCircle, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useJobStats, useQueueStats, useJobs } from '../hooks/useJobs';
import StatsCard from '../components/StatsCard';
import QueueStatsPanel from '../components/QueueStats';
import JobCard from '../components/JobCard';

export default function Dashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useJobStats();
  const { data: queueStats, isLoading: queueLoading } = useQueueStats();
  const { data: recentJobs } = useJobs({ limit: 8 } as any);

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-slate-500">Welcome back, {user?.name}</p>
        </div>
        <Link to="/jobs" className="btn-primary">
          <Plus size={16} />
          New Job
        </Link>
      </div>

      {/* Job Stats */}
      <section className="mb-8">
        <h2 className="mb-4 text-base font-semibold text-slate-700">Job Overview</h2>
        {statsLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="card h-24 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <StatsCard label="Total" value={stats.total} icon={<Layers size={22} />} color="gray" />
            <StatsCard label="Pending" value={stats.PENDING} icon={<Clock size={22} />} color="yellow" />
            <StatsCard label="Processing" value={stats.PROCESSING} icon={<Zap size={22} />} color="blue" />
            <StatsCard label="Completed" value={stats.COMPLETED} icon={<CheckCircle size={22} />} color="green" />
            <StatsCard label="Failed" value={stats.FAILED} icon={<XCircle size={22} />} color="red" />
          </div>
        ) : null}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Queue Stats */}
        <section>
          {queueLoading ? (
            <div className="card h-48 animate-pulse bg-slate-100" />
          ) : queueStats ? (
            <QueueStatsPanel data={queueStats} />
          ) : null}
        </section>

        {/* Recent Jobs */}
        <section>
          <div className="card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Recent Jobs</h2>
              <Link to="/jobs" className="text-sm text-blue-600 hover:underline">
                View all
              </Link>
            </div>
            {recentJobs?.jobs.length ? (
              <div className="space-y-2">
                {recentJobs.jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            ) : (
              <div className="flex h-32 items-center justify-center text-sm text-slate-400">
                No jobs yet.{' '}
                <Link to="/jobs" className="ml-1 text-blue-600 hover:underline">
                  Submit one
                </Link>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
