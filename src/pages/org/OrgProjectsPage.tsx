import { useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { getOrgProjects, getOrgTasks, getOrgUsers } from '@/src/lib/domain';
import type { Project, ProjectStatus } from '@/src/types/saas';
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

export function OrgProjectsPage() {
  const {
    state,
    effectiveTenantId,
    createProject,
    updateProject,
    deleteProject,
  } = useApp();

  const projects = getOrgProjects(state, effectiveTenantId);
  const members = getOrgUsers(state, effectiveTenantId);
  const orgTasks = getOrgTasks(state, effectiveTenantId);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('2026-12-08');
  const [dueDate, setDueDate] = useState('2027-02-01');
  const [status, setStatus] = useState<ProjectStatus>('active');
  const [assignedIds, setAssignedIds] = useState<string[]>([]);
  const [formError, setFormError] = useState('');

  const filtered = projects.filter((p) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDescription('');
    setStartDate(new Date().toISOString().slice(0, 10));
    setDueDate('2027-02-15');
    setStatus('active');
    setAssignedIds(members.slice(0, 2).map((m) => m.id));
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (prj: Project) => {
    setEditing(prj);
    setName(prj.name);
    setDescription(prj.description);
    setStartDate(prj.startDate);
    setDueDate(prj.dueDate);
    setStatus(prj.status);
    setAssignedIds(prj.assignedMemberIds);
    setFormError('');
    setModalOpen(true);
  };

  const toggleMember = (id: string) => {
    setAssignedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (editing) {
      const res = updateProject(editing.id, {
        name: name.trim(),
        description: description.trim(),
        startDate,
        dueDate,
        status,
        assignedMemberIds: assignedIds,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update project.');
        return;
      }
    } else {
      const res = createProject({
        name,
        description,
        startDate,
        dueDate,
        status,
        assignedMemberIds: assignedIds,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to create project.');
        return;
      }
    }
    setModalOpen(false);
  };

  return (
    <WorkspaceLayout sectionTitle="Projects">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              aria-label="Search projects"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search project name or scope..."
              className="pl-9"
            />
          </div>
          <SelectField
            aria-label="Filter projects by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-40"
          >
            <option value="all">All Statuses</option>
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="at_risk">At Risk</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </SelectField>
        </div>

        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No projects found"
          description="Create a project for your organization to start tracking milestones and tasks."
          actionLabel="Create Project"
          onAction={openCreate}
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((prj) => {
            const taskCount = orgTasks.filter((t) => t.projectId === prj.id).length;
            const assignedNames = members
              .filter((m) => prj.assignedMemberIds.includes(m.id))
              .map((m) => m.name);

            return (
              <Card key={prj.id} className="flex flex-col justify-between p-5 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <StatusLabel status={prj.status} />
                    <div className="flex items-center gap-1">
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Edit ${prj.name}`}
                        onClick={() => openEdit(prj)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label={`Delete ${prj.name}`}
                        onClick={() => setDeleteTarget(prj)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
                      </Button>
                    </div>
                  </div>
                  <div>
                    <h2 className="font-display text-base font-semibold">{prj.name}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {prj.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {taskCount} tasks · Due {prj.dueDate}
                    </span>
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
                    Team: {assignedNames.length > 0 ? assignedNames.join(', ') : 'Unassigned'}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${editing.name}` : 'Create Project'}</DialogTitle>
            <DialogDescription>
              Projects stay strictly scoped to your current organization.
            </DialogDescription>
          </DialogHeader>
          {formError && (
            <div
              role="alert"
              className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="prj-name">Project Name</Label>
              <Input
                id="prj-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Regional Hub Automation"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prj-desc">Description</Label>
              <Textarea
                id="prj-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Scope and deliverables..."
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="prj-start">Start Date</Label>
                <Input
                  id="prj-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prj-due">Due Date</Label>
                <Input
                  id="prj-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prj-status">Status</Label>
                <SelectField
                  id="prj-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="at_risk">At Risk</option>
                  <option value="completed">Completed</option>
                  <option value="archived">Archived</option>
                </SelectField>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Assign Team Members</Label>
              <div className="max-h-36 overflow-y-auto rounded-md border border-slate-200 p-2.5 space-y-1.5 dark:border-slate-800">
                {members.map((m) => (
                  <label
                    key={m.id}
                    className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={assignedIds.includes(m.id)}
                      onChange={() => toggleMember(m.id)}
                      className="rounded border-slate-300"
                    />
                    <span>{m.name}</span>
                    <span className="text-slate-400">· {m.title}</span>
                  </label>
                ))}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? 'Save Changes' : 'Create Project'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? 'project'}?`}
        description="Deleting this project will also remove all tasks assigned to it."
        confirmLabel="Delete Project"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteProject(deleteTarget.id);
        }}
      />
    </WorkspaceLayout>
  );
}
