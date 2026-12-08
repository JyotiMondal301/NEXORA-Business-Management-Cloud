import { useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  filterUsers,
  getOrgInvoices,
  getOrgUsers,
  paginateItems,
} from '@/src/lib/domain';
import type { SubscriptionPlanId, User, UserRole } from '@/src/types/saas';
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

export function OrgTeamPage() {
  const {
    state,
    effectiveTenantId,
    createUser,
    updateUser,
    toggleUserStatus,
    deleteUser,
  } = useApp();

  const orgUsers = getOrgUsers(state, effectiveTenantId);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [title, setTitle] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [formError, setFormError] = useState('');

  const filtered = filterUsers(orgUsers, query, 'all', roleFilter);
  const paged = paginateItems(filtered, page, 6);

  const openInvite = () => {
    setEditing(null);
    setName('');
    setEmail('');
    setTitle('Operations Associate');
    setRole('user');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (u: User) => {
    setEditing(u);
    setName(u.name);
    setEmail(u.email);
    setTitle(u.title);
    setRole(u.role);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (editing) {
      const res = updateUser(editing.id, {
        name: name.trim(),
        title: title.trim(),
        role,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Unable to update member.');
        return;
      }
    } else {
      const res = createUser({
        name,
        email,
        title,
        role,
        organizationId: effectiveTenantId,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Unable to invite member.');
        return;
      }
    }
    setModalOpen(false);
  };

  return (
    <WorkspaceLayout sectionTitle="Team Members">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              aria-label="Search team members"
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
            aria-label="Filter team by role"
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="all">All Roles</option>
            <option value="org_admin">Org Admin</option>
            <option value="user">Normal User</option>
          </SelectField>
        </div>

        <Button onClick={openInvite}>
          <Plus className="h-4 w-4" />
          Invite Member
        </Button>
      </div>

      {paged.items.length === 0 ? (
        <EmptyState
          title="No team members match"
          description="Invite a team member to collaborate inside this organization."
          actionLabel="Invite Member"
          onAction={openInvite}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Member</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paged.items.map((member) => (
                  <tr key={member.id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={member.name} src={member.avatarUrl} size="sm" />
                        <div>
                          <p className="font-medium">{member.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {member.email} · {member.title}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize">{member.role.replace('_', ' ')}</td>
                    <td className="px-4 py-3">
                      <StatusLabel status={member.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">{member.joinedAt}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Edit ${member.name}`}
                          onClick={() => openEdit(member)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toggleUserStatus(member.id)}
                        >
                          {member.status === 'active' ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Remove ${member.name}`}
                          onClick={() => setDeleteTarget(member)}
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
            pageSize={6}
            onPageChange={setPage}
          />
        </Card>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? `Edit ${editing.name}` : 'Invite Team Member'}</DialogTitle>
            <DialogDescription>
              Plan member quotas are enforced automatically for your organization.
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
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="tm-name">Full Name</Label>
              <Input
                id="tm-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tm-email">Work Email</Label>
              <Input
                id="tm-email"
                type="email"
                value={email}
                disabled={Boolean(editing)}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="tm-title">Job Title</Label>
                <Input
                  id="tm-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="tm-role">Role</Label>
                <SelectField
                  id="tm-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="user">Normal User</option>
                  <option value="org_admin">Organization Admin</option>
                </SelectField>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? 'Save Changes' : 'Add Member'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Remove ${deleteTarget?.name ?? 'member'}?`}
        description="They will lose access to this organization workspace."
        confirmLabel="Remove Member"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteUser(deleteTarget.id);
        }}
      />
    </WorkspaceLayout>
  );
}

export function OrgBillingPage() {
  const { state, activeOrganization, effectiveTenantId, changeOrganizationPlan } = useApp();
  const [pendingPlan, setPendingPlan] = useState<SubscriptionPlanId | null>(null);

  if (!activeOrganization) return null;

  const currentPlan = state.plans.find((p) => p.id === activeOrganization.planId);
  const invoices = getOrgInvoices(state, effectiveTenantId);
  const targetPlan = state.plans.find((p) => p.id === pendingPlan);

  return (
    <WorkspaceLayout sectionTitle="Billing &amp; Subscription">
      <Card className="p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Current Subscription (Simulated Demo Billing)
          </p>
          <h2 className="font-display text-xl font-bold">
            {currentPlan?.name} Plan · ${currentPlan?.priceMonthly}/month
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Billing Email: {activeOrganization.billingEmail} · No real payment cards are charged in this portfolio demo.
          </p>
        </div>
        <StatusLabel status={activeOrganization.status} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {state.plans.map((plan) => {
          const isCurrent = plan.id === activeOrganization.planId;
          const isUpgrade =
            currentPlan && plan.priceMonthly > currentPlan.priceMonthly;
          return (
            <Card
              key={plan.id}
              className={
                isCurrent
                  ? 'flex flex-col justify-between border-blue-600 p-6 dark:border-blue-500'
                  : 'flex flex-col justify-between p-6'
              }
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold">{plan.name}</h3>
                  {isCurrent && (
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      Current Plan
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{plan.tagline}</p>
                <p className="font-display text-3xl font-bold tabular-nums">
                  ${plan.priceMonthly}
                  <span className="text-xs font-normal text-slate-500"> / mo</span>
                </p>
                <ul className="space-y-2 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                className="mt-6 w-full"
                variant={isCurrent ? 'secondary' : isUpgrade ? 'default' : 'outline'}
                disabled={isCurrent}
                onClick={() => setPendingPlan(plan.id)}
              >
                {isCurrent
                  ? 'Active Tier'
                  : isUpgrade
                    ? `Upgrade to ${plan.name}`
                    : `Downgrade to ${plan.name}`}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Invoice History */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold">
            Simulated Invoice History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">Invoice</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Simulated Method</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3 text-right">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="px-4 py-3 font-mono text-xs">{inv.invoiceNumber}</td>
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
      </Card>

      <ConfirmDialog
        open={Boolean(pendingPlan)}
        onOpenChange={(o) => !o && setPendingPlan(null)}
        title={`Switch to ${targetPlan?.name ?? ''} plan?`}
        description={`This simulates switching ${activeOrganization.name} to $${targetPlan?.priceMonthly ?? 0}/month and records a demo invoice in your billing history.`}
        confirmLabel="Confirm Plan Change"
        onConfirm={() => {
          if (pendingPlan) {
            changeOrganizationPlan(activeOrganization.id, pendingPlan);
          }
        }}
      />
    </WorkspaceLayout>
  );
}
