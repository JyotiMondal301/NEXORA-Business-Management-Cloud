import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FolderPlus, Plus, UserPlus } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  getOrgActivityLogs,
  getOrgProjects,
  getOrgTasks,
  getOrgUsers,
} from '@/src/lib/domain';
import { KpiCard } from '@/src/components/shared/KpiCard';
import { WorkspaceLayout } from '@/src/components/shared/WorkspaceLayout';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { StatusLabel } from '@/src/components/ui/status-label';

export function OrgOverviewPage() {
  const { state, activeOrganization, effectiveTenantId } = useApp();
  const navigate = useNavigate();

  const projects = getOrgProjects(state, effectiveTenantId);
  const tasks = getOrgTasks(state, effectiveTenantId);
  const members = getOrgUsers(state, effectiveTenantId);
  const logs = getOrgActivityLogs(state, state.users.find((u) => u.id === state.currentUserId) ?? null);

  const plan = state.plans.find((p) => p.id === activeOrganization?.planId);
  const openTasks = tasks.filter((t) => t.status !== 'done');
  const completedTasks = tasks.filter((t) => t.status === 'done');

  return (
    <WorkspaceLayout sectionTitle="Organization Overview">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {activeOrganization
            ? `${activeOrganization.name} · ${activeOrganization.industry} · Tenant ID ${activeOrganization.id}`
            : 'Select an organization to inspect'}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => navigate('/org/projects')}>
            <FolderPlus className="h-4 w-4" />
            Projects
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/org/tasks')}>
            <Plus className="h-4 w-4" />
            Task Board
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/org/team')}>
            <UserPlus className="h-4 w-4" />
            Team
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Active Projects"
          value={projects.filter((p) => p.status !== 'archived').length}
          detail={
            plan?.maxProjects
              ? `Limit: ${plan.maxProjects} on ${plan.name}`
              : 'Unlimited projects'
          }
        />
        <KpiCard
          label="Open Tasks"
          value={openTasks.length}
          detail={`${completedTasks.length} completed`}
        />
        <KpiCard
          label="Team Members"
          value={members.length}
          detail={
            plan?.maxMembers
              ? `Limit: ${plan.maxMembers} seats`
              : 'Unlimited seats'
          }
        />
        <KpiCard
          label="Subscription Tier"
          value={plan ? `$${plan.priceMonthly}/mo` : '—'}
          detail={`${plan?.name ?? 'Starter'} plan (Simulated)`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Project Progress */}
        <Card className="p-5 lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Project Delivery Status</h2>
            <button
              type="button"
              onClick={() => navigate('/org/projects')}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              Manage projects
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {projects.map((prj) => (
              <div key={prj.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{prj.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Due {prj.dueDate} · {prj.assignedMemberIds.length} members
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusLabel status={prj.status} />
                    <span className="font-mono text-xs font-semibold tabular-nums">
                      {prj.progress}%
                    </span>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full bg-blue-600 transition-all dark:bg-blue-500"
                    style={{ width: `${prj.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Tasks */}
        <Card className="p-5 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Upcoming Tasks</h2>
            <button
              type="button"
              onClick={() => navigate('/org/tasks')}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              Open board
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {openTasks.slice(0, 5).map((task) => {
              const assignee = members.find((m) => m.id === task.assigneeId);
              return (
                <div key={task.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{task.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {assignee?.name ?? 'Unassigned'} · Due {task.dueDate}
                    </p>
                  </div>
                  <StatusLabel status={task.priority} />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Recent Tenant Activity */}
      <Card className="p-5 space-y-3">
        <h2 className="font-display text-base font-semibold">Recent Organization Activity</h2>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {logs.slice(0, 5).map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
              <span>
                <span className="font-medium">{log.actorName}</span> · {log.action}{' '}
                <span className="text-slate-600 dark:text-slate-400">({log.target})</span>
              </span>
              <span className="font-mono text-xs tabular-nums text-slate-500">
                {new Date(log.timestamp).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </WorkspaceLayout>
  );
}

export function OrgAnalyticsPage() {
  const { state, effectiveTenantId } = useApp();
  const projects = getOrgProjects(state, effectiveTenantId);
  const tasks = getOrgTasks(state, effectiveTenantId);
  const members = getOrgUsers(state, effectiveTenantId);

  const statusData = [
    { stage: 'To Do', count: tasks.filter((t) => t.status === 'todo').length },
    { stage: 'In Progress', count: tasks.filter((t) => t.status === 'in_progress').length },
    { stage: 'In Review', count: tasks.filter((t) => t.status === 'in_review').length },
    { stage: 'Done', count: tasks.filter((t) => t.status === 'done').length },
  ];

  const isDark = state.theme === 'dark';

  return (
    <WorkspaceLayout sectionTitle="Organization Analytics">
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Completion Rate"
          value={
            tasks.length > 0
              ? `${Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100)}%`
              : '0%'
          }
          detail={`${tasks.filter((t) => t.status === 'done').length} of ${tasks.length} tasks done`}
        />
        <KpiCard
          label="Average Project Progress"
          value={
            projects.length > 0
              ? `${Math.round(projects.reduce((s, p) => s + p.progress, 0) / projects.length)}%`
              : '0%'
          }
          detail={`Across ${projects.length} tenant projects`}
        />
        <KpiCard
          label="Active Contributors"
          value={members.filter((m) => m.status === 'active').length}
          detail={`${members.length} total tenant seats`}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">Task Distribution by Stage</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? '#1E293B' : '#E2E8F0'}
                  vertical={false}
                />
                <XAxis
                  dataKey="stage"
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: isDark ? '#94A3B8' : '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                    borderColor: isDark ? '#1E293B' : '#E2E8F0',
                    borderRadius: '8px',
                    color: isDark ? '#F1F5F9' : '#0F172A',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Tasks" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={44} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="font-display text-base font-semibold">Team Workload Distribution</h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {members.map((m) => {
              const assigned = tasks.filter((t) => t.assigneeId === m.id);
              const done = assigned.filter((t) => t.status === 'done').length;
              return (
                <div key={m.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0 text-sm">
                  <div>
                    <p className="font-medium">{m.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{m.title}</p>
                  </div>
                  <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                    {assigned.length} assigned · {done} done
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </WorkspaceLayout>
  );
}
