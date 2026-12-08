import { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { getOrgNotifications } from '@/src/lib/domain';
import { EmptyState } from '@/src/components/shared/EmptyState';
import { WorkspaceLayout } from '@/src/components/shared/WorkspaceLayout';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

const TYPE_LABELS: Record<string, string> = {
  user_joined: 'Team Member',
  project_updated: 'Project',
  task_assigned: 'Task',
  subscription_renewed: 'Subscription',
  payment_received: 'Billing (Simulated)',
  organization_created: 'Tenant',
};

export function NotificationsView() {
  const { state, currentUser, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const allNotifications = getOrgNotifications(state, currentUser);
  const unreadCount = allNotifications.filter((n) => !n.read).length;
  const visible =
    filter === 'unread' ? allNotifications.filter((n) => !n.read) : allNotifications;

  return (
    <WorkspaceLayout sectionTitle="Notifications">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded px-3 py-1.5 text-xs font-medium cursor-pointer ${
              filter === 'all'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            All ({allNotifications.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('unread')}
            className={`rounded px-3 py-1.5 text-xs font-medium cursor-pointer ${
              filter === 'unread'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={unreadCount === 0}
          onClick={markAllNotificationsRead}
        >
          <CheckCheck className="h-4 w-4" />
          Mark all as read
        </Button>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No notifications to show"
          description={
            filter === 'unread'
              ? 'You have read all tenant updates and task assignments.'
              : 'Notifications for task assignments, team joins, and billing events will appear here.'
          }
          actionLabel={filter === 'unread' ? 'View all notifications' : undefined}
          onAction={filter === 'unread' ? () => setFilter('all') : undefined}
        />
      ) : (
        <Card className="divide-y divide-slate-200 dark:divide-slate-800">
          {visible.map((item) => (
            <div
              key={item.id}
              className={`flex flex-wrap items-start justify-between gap-4 p-4 transition-colors ${
                item.read ? '' : 'bg-blue-50/40 dark:bg-blue-950/20'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                  <Bell className="h-4 w-4" />
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-blue-700 dark:text-blue-400">
                      {TYPE_LABELS[item.type] ?? item.type}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                    {!item.read && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-900 dark:text-white">Unread</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{item.message}</p>
                </div>
              </div>

              {!item.read && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => markNotificationRead(item.id)}
                >
                  Mark read
                </Button>
              )}
            </div>
          ))}
        </Card>
      )}
    </WorkspaceLayout>
  );
}
