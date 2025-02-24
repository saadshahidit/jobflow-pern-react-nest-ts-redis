import { QueueStats } from '../types';

interface QueueRowProps {
  name: string;
  counts: QueueStats['queues'][keyof QueueStats['queues']];
}

function QueueRow({ name, counts }: QueueRowProps) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-100 px-4 py-3">
      <span className="w-24 font-medium capitalize text-slate-800">{name}</span>
      <div className="flex gap-4 text-sm">
        <span className="text-blue-600">
          <span className="font-semibold">{counts.active}</span>
          <span className="ml-1 text-slate-400">active</span>
        </span>
        <span className="text-yellow-600">
          <span className="font-semibold">{counts.waiting}</span>
          <span className="ml-1 text-slate-400">waiting</span>
        </span>
        <span className="text-green-600">
          <span className="font-semibold">{counts.completed}</span>
          <span className="ml-1 text-slate-400">done</span>
        </span>
        <span className="text-red-600">
          <span className="font-semibold">{counts.failed}</span>
          <span className="ml-1 text-slate-400">failed</span>
        </span>
        {counts.delayed > 0 && (
          <span className="text-purple-600">
            <span className="font-semibold">{counts.delayed}</span>
            <span className="ml-1 text-slate-400">delayed</span>
          </span>
        )}
      </div>
    </div>
  );
}

interface QueueStatsProps {
  data: QueueStats;
}

export default function QueueStatsPanel({ data }: QueueStatsProps) {
  return (
    <div className="card">
      <h2 className="mb-4 text-base font-semibold text-slate-900">Queue Health</h2>
      <div className="space-y-2">
        <QueueRow name="email" counts={data.queues.email} />
        <QueueRow name="export" counts={data.queues.export} />
        <QueueRow name="transform" counts={data.queues.transform} />
      </div>
    </div>
  );
}
