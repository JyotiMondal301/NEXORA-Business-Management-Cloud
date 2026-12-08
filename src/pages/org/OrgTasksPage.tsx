import { useState } from 'react';
import { LayoutGrid, List, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { getOrgProjects, getOrgTasks, getOrgUsers } from '@/src/lib/domain';
import type { Task, TaskPriority, TaskStatus } from '@/src/types/saas';
import { EmptyState } from '@/src/components/shared/EmptyState';
import { WorkspaceLayout } from '@/src/components/shared/WorkspaceLayout';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { ConfirmDialog } from '@/src/components/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { Input, Label, SelectField, Textarea } from '@/src/components/ui/input';
import { StatusLabel } from '@/src/components/ui/status-label';

const COLUMNS: Array<{ id: TaskStatus; label: string }> = [
  { id: 'todo', label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'in_review', label: 'In Review' },
  { id: 'done', label: 'Done' },
];

export function OrgTasksPage() {
  const {
    state,
    effectiveTenantId,
    createTask,
    updateTask,
    moveTaskStatus,
    deleteTask,
  } = useApp();

  const projects = getOrgProjects(state, effectiveTenantId);
  const tasks = getOrgTasks(state, effectiveTenantId);
  const members = getOrgUsers(state, effectiveTenantId);

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [query, setQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('2026-12-28');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [formError, setFormError] = useState('');

  const filtered = tasks.filter((t) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q || t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    const matchesProj = projectFilter === 'all' || t.projectId === projectFilter;
    const matchesPrio = priorityFilter === 'all' || t.priority === priorityFilter;
    return matchesQ && matchesProj && matchesPrio;
  });

  const openCreate = (defaultStatus: TaskStatus = 'todo') => {
    setEditing(null);
    setTitle('');
    setDescription('');
    setProjectId(projects[0]?.id ?? '');
    setAssigneeId(members[0]?.id ?? '');
    setPriority('medium');
    setDueDate('2026-12-28');
    setStatus(defaultStatus);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setTitle(task.title);
    setDescription(task.description);
    setProjectId(task.projectId);
    setAssigneeId(task.assigneeId);
    setPriority(task.priority);
    setDueDate(task.dueDate);
    setStatus(task.status);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!projectId) {
      setFormError('Create a project before adding tasks.');
      return;
    }
    if (editing) {
      const res = updateTask(editing.id, {
        title: title.trim(),
        description: description.trim(),
        projectId,
        assigneeId,
        priority,
        dueDate,
        status,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update task.');
        return;
      }
    } else {
      const res = createTask({
        projectId,
        title,
        description,
        priority,
        assigneeId,
        dueDate,
        status,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to create task.');
        return;
      }
    }
    setModalOpen(false);
  };

  const projectName = (id: string) =>
    projects.find((p) => p.id === id)?.name ?? 'Project';
  const assigneeName = (id: string) =>
    members.find((m) => m.id === id)?.name ?? 'Unassigned';

  return (
    <WorkspaceLayout sectionTitle="Tasks">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              aria-label="Search tasks"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search task title..."
              className="pl-9"
            />
          </div>
          <SelectField
            aria-label="Filter tasks by project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="w-48"
          >
            <option value="all">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectField>
          <SelectField
            aria-label="Filter tasks by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="w-36"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </SelectField>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-md border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('kanban')}
              aria-label="Kanban board view"
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                viewMode === 'kanban'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Kanban
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>
          <Button onClick={() => openCreate('todo')}>
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No tasks match your filters"
          description="Create a task or clear your project/priority filters to view the board."
          actionLabel="Create Task"
          onAction={() => openCreate('todo')}
        />
      ) : viewMode === 'kanban' ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (draggedTaskId) {
                    moveTaskStatus(draggedTaskId, col.id);
                    setDraggedTaskId(null);
                  }
                }}
                className="flex flex-col rounded-lg border border-slate-200 bg-slate-100/70 p-3 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="mb-3 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {col.label}
                    </h2>
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {colTasks.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Add task to ${col.label}`}
                    onClick={() => openCreate(col.id)}
                    className="rounded p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-3">
                  {colTasks.map((task) => (
                    <Card
                      key={task.id}
                      draggable
                      onDragStart={() => setDraggedTaskId(task.id)}
                      onDragEnd={() => setDraggedTaskId(null)}
                      className="p-3.5 space-y-2.5 cursor-grab active:cursor-grabbing"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <StatusLabel status={task.priority} />
                        <div className="flex items-center gap-0.5">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Edit ${task.title}`}
                            onClick={() => openEdit(task)}
                            className="h-7 w-7"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${task.title}`}
                            onClick={() => setDeleteTarget(task)}
                            className="h-7 w-7"
                          >
                            <Trash2 className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                          </Button>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-100">
                          {task.title}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {projectName(task.projectId)}
                        </p>
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-100 pt-2 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <span className="truncate">{assigneeName(task.assigneeId)}</span>
                        <span className="font-mono tabular-nums shrink-0">{task.dueDate}</span>
                      </div>
                      <select
                        aria-label={`Change status for ${task.title}`}
                        value={task.status}
                        onChange={(e) => moveTaskStatus(task.id, e.target.value as TaskStatus)}
                        className="w-full rounded border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.id} value={c.id}>
                            Move to: {c.label}
                          </option>
                        ))}
                      </select>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Task</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Due Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filtered.map((task) => (
                  <tr key={task.id}>
                    <td className="px-4 py-3 font-medium">{task.title}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                      {projectName(task.projectId)}
                    </td>
                    <td className="px-4 py-3">{assigneeName(task.assigneeId)}</td>
                    <td className="px-4 py-3">
                      <StatusLabel status={task.priority} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">{task.dueDate}</td>
                    <td className="px-4 py-3">
                      <select
                        aria-label={`Status for ${task.title}`}
                        value={task.status}
                        onChange={(e) => moveTaskStatus(task.id, e.target.value as TaskStatus)}
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-800 dark:bg-slate-950"
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Edit ${task.title}`}
                          onClick={() => openEdit(task)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete ${task.title}`}
                          onClick={() => setDeleteTarget(task)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Task Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Task' : 'Create Task'}</DialogTitle>
            <DialogDescription>
              Task changes automatically recalculate parent project progress.
            </DialogDescription>
          </DialogHeader>
          {formError && (
            <p className="mb-3 text-xs font-medium text-red-600 dark:text-red-400">
              {formError}
            </p>
          )}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="t-title">Task Title</Label>
              <Input
                id="t-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Validate webhook retry queue"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-desc">Description</Label>
              <Textarea
                id="t-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Acceptance notes..."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="t-proj">Project</Label>
                <SelectField
                  id="t-proj"
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </SelectField>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-assignee">Assignee</Label>
                <SelectField
                  id="t-assignee"
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </SelectField>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="t-prio">Priority</Label>
                <SelectField
                  id="t-prio"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </SelectField>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-status">Status</Label>
                <SelectField
                  id="t-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaskStatus)}
                >
                  {COLUMNS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </SelectField>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="t-due">Due Date</Label>
                <Input
                  id="t-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? 'Save Task' : 'Create Task'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete task "${deleteTarget?.title ?? ''}"?`}
        description="This action removes the task and updates project completion."
        confirmLabel="Delete Task"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteTask(deleteTarget.id);
        }}
      />
    </WorkspaceLayout>
  );
}
