import { cn } from '@/lib/utils/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  /** Accepted for older callers; the number speaks for itself. */
  icon?: React.ReactNode;
  /** One quiet line of context under the number. */
  note?: React.ReactNode;
  trend?: { value: number; label: string };
  className?: string;
}

export default function StatCard({ label, value, note, trend, className }: StatCardProps) {
  return (
    <div className={cn('min-w-0 bg-white dark:bg-gray-900 rounded-2xl p-5 sm:p-6', className)}>
      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{label}</p>
      <p className="mt-1.5 text-2xl sm:text-3xl font-display font-extrabold text-gray-900 dark:text-white tabular-nums">{value}</p>
      {trend && (
        <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400">
          {trend.value === 0 ? 'No change' : `${trend.value > 0 ? 'Up' : 'Down'} ${Math.abs(trend.value)}%`} {trend.label}
        </p>
      )}
      {note && <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400">{note}</p>}
    </div>
  );
}
