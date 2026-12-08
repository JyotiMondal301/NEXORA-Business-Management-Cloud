import { useState } from 'react';
import { Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { filterUsers, paginateItems } from '@/src/lib/domain';
import type { SubscriptionPlan, User, UserRole } from '@/src/types/saas';
import { EmptyState } from '@/src/components/shared/EmptyState';
import { WorkspaceLayout } from '@/src/components/shared/WorkspaceLayout';
import { Avatar } from '@/src/components/ui/avatar';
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
import { Input, Label, SelectField } from '@/src/components/ui/input';
import { PaginationControls } from '@/src/components/ui/pagination-controls';
import { StatusLabel } from '@/src/components/ui/status-label';

const PAGE_SIZE = 6;

export function AdminUsersPage() {
  const { state, createUser, updateUser, toggleUserStatus, deleteUser } = useApp();
  const [query, setQuery] = useState('');
  const [orgFilter, setOrgFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [organizationId, setOrganizationId] = useState<string>('org_acme');
  const [formError, setFormError] = useState('');

  const filtered = filterUsers(state.users, query, orgFilter, roleFilter);
  const paged = paginateItems(filtered, page, PAGE_SIZE);

  const orgNameFor = (orgId: string | null) =>
    orgId
      ? state.organizations.find((o) => o.id === orgId)?.name ?? 'Unknown'
      : 'Platform Owner';

  const openCreate = () => {
    setEditingUser(null);
    setName('');
    setEmail('');
    setTitle('Operations Specialist');
    setRole('user');
    setOrganizationId(state.organizations[0]?.id ?? 'org_acme');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (u: User) => {
    setEditingUser(u);
    setName(u.name);
    setEmail(u.email);
    setTitle(u.title);
    setRole(u.role);
    setOrganizationId(u.organizationId ?? state.organizations[0]?.id ?? 'org_acme');
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (editingUser) {
      const res = updateUser(editingUser.id, {
        name: name.trim(),
        title: title.trim(),
        role,
        organizationId: role === 'super_admin' ? null : organizationId,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Could not update user.');
        return;
      }
    } else {
      const res = createUser({
        name,
        email,
        title,
        role,
        organizationId: role === 'super_admin' ? null : organizationId,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Could not create user.');
        return;
      }
    }
    setModalOpen(false);
  };

  return (
    <WorkspaceLayout sectionTitle="Platform Users">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[260px]">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              aria-label="Search platform users"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, email, or title..."
              className="pl-9"
            />
          </div>
          <SelectField
            aria-label="Filter users by organization"
            value={orgFilter}
            onChange={(e) => {
              setOrgFilter(e.target.value);
              setPage(1);
            }}
            className="w-48"
          >
            <option value="all">All Organizations</option>
            <option value="platform">Platform Admins</option>
            {state.organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </SelectField>
          <SelectField
            aria-label="Filter users by role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="all">All Roles</option>
            <option value="super_admin">Super Admin</option>
            <option value="org_admin">Org Admin</option>
            <option value="user">Normal User</option>
          </SelectField>
        </div>

        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add User
        </Button>
      </div>

      {paged.items.length === 0 ? (
        <EmptyState
          title="No matching users"
          description="Adjust your organization or role filters, or create a new user."
          actionLabel="Add User"
          onAction={openCreate}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paged.items.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.name} src={u.avatarUrl} size="sm" />
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {u.email} · {u.title}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{orgNameFor(u.organizationId)}</td>
                    <td className="px-4 py-3 capitalize">{u.role.replace('_', ' ')}</td>
                    <td className="px-4 py-3">
                      <StatusLabel status={u.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                      {u.joinedAt}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`View profile of ${u.name}`}
                          onClick={() => setProfileUser(u)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Edit ${u.name}`}
                          onClick={() => openEdit(u)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleUserStatus(u.id)}
                        >
                          {u.status === 'active' ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete ${u.name}`}
                          onClick={() => setDeleteTarget(u)}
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
          <PaginationControls
            currentPage={paged.currentPage}
            totalPages={paged.totalPages}
            totalItems={paged.totalItems}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </Card>
      )}

      {/* Create / Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUser ? `Edit ${editingUser.name}` : 'Add Platform User'}</DialogTitle>
            <DialogDescription>
              Assign organization membership and workspace role.
            </DialogDescription>
          </DialogHeader>
          {formError && (
            <p className="mb-3 text-xs font-medium text-red-600 dark:text-red-400">
              {formError}
            </p>
          )}
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="au-name">Full Name</Label>
                <Input
                  id="au-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="au-email">Email</Label>
                <Input
                  id="au-email"
                  type="email"
                  value={email}
                  disabled={Boolean(editingUser)}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="au-title">Title</Label>
              <Input
                id="au-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="au-role">Role</Label>
                <SelectField
                  id="au-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="user">Normal User</option>
                  <option value="org_admin">Organization Admin</option>
                  <option value="super_admin">Super Admin</option>
                </SelectField>
              </div>
              {role !== 'super_admin' && (
                <div className="space-y-1.5">
                  <Label htmlFor="au-org">Organization</Label>
                  <SelectField
                    id="au-org"
                    value={organizationId}
                    onChange={(e) => setOrganizationId(e.target.value)}
                  >
                    {state.organizations.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </SelectField>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingUser ? 'Save Changes' : 'Create User'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Profile Modal */}
      <Dialog open={Boolean(profileUser)} onOpenChange={(o) => !o && setProfileUser(null)}>
        <DialogContent className="max-w-md">
          {profileUser && (
            <>
              <DialogHeader>
                <DialogTitle>{profileUser.name}</DialogTitle>
                <DialogDescription>{profileUser.email}</DialogDescription>
              </DialogHeader>
              <div className="flex items-center gap-4 py-2">
                <Avatar name={profileUser.name} src={profileUser.avatarUrl} size="lg" />
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{profileUser.title}</p>
                  <p className="text-xs text-slate-500">
                    {orgNameFor(profileUser.organizationId)} · {profileUser.role.replace('_', ' ')}
                  </p>
                  <StatusLabel status={profileUser.status} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setProfileUser(null)}>Close</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Remove ${deleteTarget?.name ?? 'user'}?`}
        description="The user will immediately lose access to their assigned organization workspace."
        confirmLabel="Remove User"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteUser(deleteTarget.id);
        }}
      />
    </WorkspaceLayout>
  );
}

export function AdminPlansPage() {
  const { state, updatePlanCatalog } = useApp();
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [price, setPrice] = useState('19');
  const [tagline, setTagline] = useState('');
  const [maxMembers, setMaxMembers] = useState('');
  const [maxProjects, setMaxProjects] = useState('');

  const openEdit = (plan: SubscriptionPlan) => {
    setEditingPlan(plan);
    setPrice(String(plan.priceMonthly));
    setTagline(plan.tagline);
    setMaxMembers(plan.maxMembers === null ? '' : String(plan.maxMembers));
    setMaxProjects(plan.maxProjects === null ? '' : String(plan.maxProjects));
  };

  return (
    <WorkspaceLayout sectionTitle="Subscription Plans">
      <div className="grid gap-6 lg:grid-cols-3">
        {state.plans.map((plan) => {
          const subscriberCount = state.organizations.filter(
            (o) => o.planId === plan.id && o.status !== 'suspended',
          ).length;
          return (
            <Card key={plan.id} className="flex flex-col justify-between p-6 space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">{plan.name}</h2>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {subscriberCount} active orgs
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{plan.tagline}</p>
                <p className="font-display text-3xl font-bold tabular-nums">
                  ${plan.priceMonthly}
                  <span className="text-xs font-normal text-slate-500"> / mo</span>
                </p>
                <div className="space-y-1.5 border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                  <p>
                    Member Limit:{' '}
                    <span className="font-mono font-semibold">
                      {plan.maxMembers === null ? 'Unlimited' : plan.maxMembers}
                    </span>
                  </p>
                  <p>
                    Project Limit:{' '}
                    <span className="font-mono font-semibold">
                      {plan.maxProjects === null ? 'Unlimited' : plan.maxProjects}
                    </span>
                  </p>
                  <p>Analytics: {plan.analyticsLevel}</p>
                  <p>Support: {plan.supportTier}</p>
                </div>
              </div>
              <Button variant="outline" onClick={() => openEdit(plan)}>
                Configure {plan.name}
              </Button>
            </Card>
          );
        })}
      </div>

      <Dialog open={Boolean(editingPlan)} onOpenChange={(o) => !o && setEditingPlan(null)}>
        <DialogContent>
          {editingPlan && (
            <>
              <DialogHeader>
                <DialogTitle>Configure {editingPlan.name} Tier</DialogTitle>
                <DialogDescription>
                  Update simulated monthly pricing and quota limits.
                </DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updatePlanCatalog(editingPlan.id, {
                    priceMonthly: Number(price) || editingPlan.priceMonthly,
                    tagline: tagline.trim(),
                    maxMembers: maxMembers.trim() ? Number(maxMembers) : null,
                    maxProjects: maxProjects.trim() ? Number(maxProjects) : null,
                  });
                  setEditingPlan(null);
                }}
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <Label htmlFor="pl-price">Monthly Price ($ USD)</Label>
                  <Input
                    id="pl-price"
                    type="number"
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="pl-tag">Audience Tagline</Label>
                  <Input
                    id="pl-tag"
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="pl-mem">Max Members (blank = unlimited)</Label>
                    <Input
                      id="pl-mem"
                      type="number"
                      min={1}
                      value={maxMembers}
                      onChange={(e) => setMaxMembers(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="pl-prj">Max Projects (blank = unlimited)</Label>
                    <Input
                      id="pl-prj"
                      type="number"
                      min={1}
                      value={maxProjects}
                      onChange={(e) => setMaxProjects(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setEditingPlan(null)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save Tier</Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </WorkspaceLayout>
  );
}

export function AdminPaymentsPage() {
  const { state } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const filtered = state.invoices.filter((inv) => {
    const q = query.trim().toLowerCase();
    const matchesQ =
      !q ||
      inv.organizationName.toLowerCase().includes(q) ||
      inv.invoiceNumber.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesQ && matchesStatus;
  });
  const paged = paginateItems(filtered, page, 6);

  return (
    <WorkspaceLayout sectionTitle="Payments &amp; Invoices">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              aria-label="Search invoices"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search invoice # or tenant..."
              className="pl-9"
            />
          </div>
          <SelectField
            aria-label="Filter payments by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="all">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </SelectField>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Simulated demo billing ledger · No real payment instruments processed
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {paged.items.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-mono text-xs">{inv.invoiceNumber}</td>
                  <td className="px-4 py-3 font-medium">{inv.organizationName}</td>
                  <td className="px-4 py-3 capitalize">{inv.planId}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                    {inv.methodLabel}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums">{inv.date}</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold tabular-nums">
                    ${inv.amount}
                  </td>
                  <td className="px-4 py-3">
                    <StatusLabel status={inv.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationControls
          currentPage={paged.currentPage}
          totalPages={paged.totalPages}
          totalItems={paged.totalItems}
          pageSize={6}
          onPageChange={setPage}
        />
      </Card>
    </WorkspaceLayout>
  );
}

export function AdminActivityPage() {
  const { state } = useApp();
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);

  const filtered = state.activityLogs.filter(
    (log) => category === 'all' || log.category === category,
  );
  const paged = paginateItems(filtered, page, 8);

  return (
    <WorkspaceLayout sectionTitle="Activity Logs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Platform-wide audit events across tenants, users, projects, and simulated billing.
        </p>
        <SelectField
          aria-label="Filter activity category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="w-44"
        >
          <option value="all">All Categories</option>
          <option value="organization">Organization</option>
          <option value="user">User</option>
          <option value="project">Project</option>
          <option value="billing">Billing</option>
          <option value="security">Security</option>
        </SelectField>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {paged.items.map((log) => (
                <tr key={log.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{log.actorName}</p>
                    <p className="text-xs text-slate-500">{log.actorEmail}</p>
                  </td>
                  <td className="px-4 py-3">{log.action}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{log.target}</td>
                  <td className="px-4 py-3 capitalize text-xs font-medium">{log.category}</td>
                  <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-500">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationControls
          currentPage={paged.currentPage}
          totalPages={paged.totalPages}
          totalItems={paged.totalItems}
          pageSize={8}
          onPageChange={setPage}
        />
      </Card>
    </WorkspaceLayout>
  );
}
