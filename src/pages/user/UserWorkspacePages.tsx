import { useState } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  getOrgUsers,
  getUserAssignedProjects,
  getUserAssignedTasks,
} from '@/src/lib/domain';
import type { TaskStatus } from '@/src/types/saas';
import { EmptyState } from '@/src/components/shared/EmptyState';
import { KpiCard } from '@/src/components/shared/KpiCard';
import { WorkspaceLayout } from '@/src/components/shared/WorkspaceLayout';
import { Avatar } from '@/src/components/ui/avatar';
import { Card } from '@/src/components/ui/card';
import { Input, SelectField } from '@/src/components/ui/input';
import { StatusLabel } from '@/src/components/ui/status-label';

export function UserTasksPage() {
  const { state, currentUser, moveTaskStatus } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const tasks = getUserAssignedTasks(state, currentUser);
  const projects = getUserAssignedProjects(state, currentUser);

  const filtered = tasks.filter((t) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  const projectName = (id: string) =>
    projects.find((p) => p.id === id)?.name ?? 'Assigned Project';

  return (
    <WorkspaceLayout sectionTitle="My Tasks">
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Assigned to Me"
          value={tasks.length}
          detail="Scoped to your organization"
        />
        <KpiCard
          label="In Progress / Review"
          value={
            tasks.filter((t) => t.status === 'in_progress' || t.status === 'in_review')
              .length
          }
          detail="Active work items"
        />
        <KpiCard
          label="Completed"
          value={tasks.filter((t) => t.status === 'done').length}
          detail="Finished deliverables"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            aria-label="Search my tasks"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search assigned tasks..."
            className="pl-9"
          />
        </div>
        <SelectField
          aria-label="Filter my tasks by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-44"
        >
          <option value="all">All Statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="in_review">In Review</option>
          <option value="done">Done</option>
        </SelectField>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No assigned tasks found"
          description="Tasks assigned to you by your organization administrator appear here."
        />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {filtered.map((task) => (
              <Card key={task.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <StatusLabel status={task.priority} />
                  <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                    Due {task.dueDate}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold">{task.title}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {projectName(task.projectId)}
                  </p>
                </div>
                <select
                  aria-label={`Mobile status for ${task.title}`}
                  value={task.status}
                  onChange={(e) => moveTaskStatus(task.id, e.target.value as TaskStatus)}
                  className="w-full rounded border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-950"
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="in_review">In Review</option>
                  <option value="done">Done</option>
                </select>
              </Card>
            ))}
          </div>

          <Card className="hidden overflow-hidden md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Task</th>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Due Date</th>
                    <th className="px-4 py-3">Update Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {filtered.map((task) => (
                    <tr key={task.id}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{task.title}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {task.description}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {projectName(task.projectId)}
                      </td>
                      <td className="px-4 py-3">
                        <StatusLabel status={task.priority} />
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums">
                        {task.dueDate}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Update status for ${task.title}`}
                          value={task.status}
                          onChange={(e) => moveTaskStatus(task.id, e.target.value as TaskStatus)}
                          className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950"
                        >
                          <option value="todo">To Do</option>
                          <option value="in_progress">In Progress</option>
                          <option value="in_review">In Review</option>
                          <option value="done">Done</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </WorkspaceLayout>
  );
}

export function UserProjectsPage() {
  const { state, currentUser } = useApp();
  const projects = getUserAssignedProjects(state, currentUser);
  const members = getOrgUsers(state, currentUser?.organizationId ?? null);

  return (
    <WorkspaceLayout sectionTitle="My Projects">
      {projects.length === 0 ? (
        <EmptyState
          title="No assigned projects"
          description="You will see projects here once an organization admin assigns you to a team."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((prj) => {
            const roster = members
              .filter((m) => prj.assignedMemberIds.includes(m.id))
              .map((m) => m.name);
            return (
              <Card key={prj.id} className="flex flex-col justify-between p-5 space-y-4">
                <div className="space-y-2">
                  <StatusLabel status={prj.status} />
                  <h2 className="font-display text-base font-semibold">{prj.name}</h2>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {prj.description}
                  </p>
                </div>
                <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Due {prj.dueDate}</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {prj.progress}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full bg-blue-600 dark:bg-blue-500"
                      style={{ width: `${prj.progress}%` }}
                    />
                  </div>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    Team: {roster.join(', ')}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </WorkspaceLayout>
  );
}

export function UserTeamPage() {
  const { state, currentUser, activeOrganization } = useApp();
  const members = getOrgUsers(state, currentUser?.organizationId ?? null);

  return (
    <WorkspaceLayout sectionTitle="Organization Team">
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Colleagues inside {activeOrganization?.name ?? 'your organization'}. Members outside your tenant are strictly isolated.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => (
          <Card key={member.id} className="p-5 flex items-start gap-3.5">
            <Avatar name={member.name} src={member.avatarUrl} />
            <div className="min-w-0 space-y-1">
              <p className="truncate text-sm font-semibold">{member.name}</p>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {member.title}
              </p>
              <p className="truncate font-mono text-xs text-slate-500 dark:text-slate-400">
                {member.email}
              </p>
              <div className="pt-1">
                <StatusLabel status={member.status} />
              </div>
            </div>
          </Card>
        ))}
      </div>
    </WorkspaceLayout>
  );
}
