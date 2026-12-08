import { cn } from '@/src/lib/utils';
import { Card } from '@/src/components/ui/card';

interface KpiCardProps {
  label: string;
  value: string | number;
  detail?: string;
  delta?: string;
  deltaPositive?: boolean;
  className?: string;
}

export function KpiCard({
  label,
  value,
  detail,
  delta,
  deltaPositive = true,
  className,
}: KpiCardProps) {
  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
        {delta && (
          <span
            className={cn(
              'font-mono text-xs font-medium tabular-nums whitespace-nowrap',
              deltaPositive
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-700 dark:text-red-400',
            )}
          >
            {delta}
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-2xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-100">
        {value}
      </p>
      {detail && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{detail}</p>
      )}
    </Card>
  );
}
