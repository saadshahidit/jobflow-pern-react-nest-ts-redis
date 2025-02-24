import { ReactNode } from 'react';

interface StatsCardProps {
  label: string;
  value: number | string;
  color?: 'gray' | 'yellow' | 'blue' | 'green' | 'red';
  icon?: ReactNode;
}

const colorMap = {
  gray: 'bg-slate-100 text-slate-700',
  yellow: 'bg-yellow-100 text-yellow-700',
  blue: 'bg-blue-100 text-blue-700',
  green: 'bg-green-100 text-green-700',
  red: 'bg-red-100 text-red-700',
};

const valueColorMap = {
  gray: 'text-slate-900',
  yellow: 'text-yellow-800',
  blue: 'text-blue-800',
  green: 'text-green-800',
  red: 'text-red-800',
};

export default function StatsCard({ label, value, color = 'gray', icon }: StatsCardProps) {
  return (
    <div className="card flex items-center gap-4">
      {icon && (
        <div className={`flex h-12 w-12 items-center justify-center rounded-lg ${colorMap[color]}`}>
          {icon}
        </div>
      )}
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className={`text-2xl font-bold ${valueColorMap[color]}`}>{value}</p>
      </div>
    </div>
  );
}
