import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  PauseCircle,
  XCircle,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const toneClasses: Record<Tone, string> = {
  success: 'text-emerald-700 dark:text-emerald-400',
  warning: 'text-amber-700 dark:text-amber-400',
  danger: 'text-red-700 dark:text-red-400',
  info: 'text-blue-700 dark:text-blue-400',
  neutral: 'text-slate-600 dark:text-slate-400',
};

const toneMap: Record<string, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'success' },
  paid: { label: 'Paid', tone: 'success' },
  done: { label: 'Done', tone: 'success' },
  completed: { label: 'Completed', tone: 'success' },
  trial: { label: 'Trial', tone: 'info' },
  in_progress: { label: 'In Progress', tone: 'info' },
  in_review: { label: 'In Review', tone: 'warning' },
  planning: { label: 'Planning', tone: 'neutral' },
  pending: { label: 'Pending', tone: 'warning' },
  at_risk: { label: 'At Risk', tone: 'warning' },
  suspended: { label: 'Suspended', tone: 'danger' },
  inactive: { label: 'Inactive', tone: 'neutral' },
  failed: { label: 'Failed', tone: 'danger' },
  archived: { label: 'Archived', tone: 'neutral' },
  todo: { label: 'To Do', tone: 'neutral' },
  low: { label: 'Low', tone: 'neutral' },
  medium: { label: 'Medium', tone: 'info' },
  high: { label: 'High', tone: 'warning' },
  urgent: { label: 'Urgent', tone: 'danger' },
};

export function StatusLabel({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const entry = toneMap[status] ?? { label: status, tone: 'neutral' as Tone };
  const Icon =
    entry.tone === 'success'
      ? CheckCircle2
      : entry.tone === 'warning'
        ? AlertTriangle
        : entry.tone === 'danger'
          ? XCircle
          : entry.tone === 'info'
            ? Clock
            : PauseCircle;

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap shrink-0',
        toneClasses[entry.tone],
        className,
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{entry.label}</span>
    </span>
  );
}
