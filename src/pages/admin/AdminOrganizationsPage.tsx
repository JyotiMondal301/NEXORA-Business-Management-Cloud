import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Eye, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  filterOrganizations,
  getOrgProjects,
  getOrgUsers,
  paginateItems,
} from '@/src/lib/domain';
import type { Organization, OrganizationStatus, SubscriptionPlanId } from '@/src/types/saas';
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
import { Input, Label, SelectField } from '@/src/components/ui/input';
import { PaginationControls } from '@/src/components/ui/pagination-controls';
import { StatusLabel } from '@/src/components/ui/status-label';

const PAGE_SIZE = 5;

export function AdminOrganizationsPage() {
  const {
    state,
    createOrganization,
    updateOrganization,
    toggleOrganizationStatus,
    deleteOrganization,
    switchActiveOrganization,
  } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [detailOrg, setDetailOrg] = useState<Organization | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Organization | null>(null);

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [planId, setPlanId] = useState<SubscriptionPlanId>('professional');
  const [region, setRegion] = useState('US-East');
  const [status, setStatus] = useState<OrganizationStatus>('active');
  const [formError, setFormError] = useState('');

  const filtered = filterOrganizations(state.organizations, query, statusFilter, planFilter);
  const paged = paginateItems(filtered, page, PAGE_SIZE);

  const openCreate = () => {
    setEditingOrg(null);
    setName('');
    setIndustry('Operations');
    setOwnerName('');
    setOwnerEmail('');
    setPlanId('professional');
    setRegion('US-East');
    setStatus('active');
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (org: Organization) => {
    setEditingOrg(org);
    setName(org.name);
    setIndustry(org.industry);
    setOwnerName(org.ownerName);
    setOwnerEmail(org.ownerEmail);
    setPlanId(org.planId);
    setRegion(org.region);
    setStatus(org.status);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (editingOrg) {
      const res = updateOrganization(editingOrg.id, {
        name: name.trim(),
        industry: industry.trim(),
        ownerName: ownerName.trim(),
        ownerEmail: ownerEmail.trim(),
        planId,
        region,
        status,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to update organization.');
        return;
      }
    } else {
      const res = createOrganization({
        name,
        industry,
        ownerName,
        ownerEmail,
        planId,
        region,
        status,
      });
      if (!res.ok) {
        setFormError(res.error ?? 'Failed to create organization.');
        return;
      }
    }
    setModalOpen(false);
  };

  return (
    <WorkspaceLayout sectionTitle="Organizations">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-1 flex-wrap items-center gap-3 min-w-[260px]">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              aria-label="Search organizations"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, ID, owner, or industry..."
              className="pl-9"
            />
          </div>
          <SelectField
            aria-label="Filter by organization status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="trial">Trial</option>
            <option value="suspended">Suspended</option>
          </SelectField>
          <SelectField
            aria-label="Filter by subscription plan"
            value={planFilter}
            onChange={(e) => {
              setPlanFilter(e.target.value);
              setPage(1);
            }}
            className="w-40"
          >
            <option value="all">All Plans</option>
            {state.plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </SelectField>
        </div>

        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          New Organization
        </Button>
      </div>

      {paged.items.length === 0 ? (
        <EmptyState
          title="No matching organizations"
          description="Try clearing your search filter or create a new tenant organization."
          actionLabel="Create Organization"
          onAction={openCreate}
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">Organization</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3 text-right">Members</th>
                  <th className="px-4 py-3">Plan</th>
                  <th className="px-4 py-3">Registered</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paged.items.map((org) => {
                  const members = getOrgUsers(state, org.id).length;
                  return (
                    <tr
                      key={org.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white"
                            style={{ backgroundColor: org.accentColor }}
                          >
                            {org.logoInitials}
                          </div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-slate-100">
                              {org.name}
                            </p>
                            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                              {org.id} · {org.industry}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{org.ownerName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {org.ownerEmail}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {members}
                      </td>
                      <td className="px-4 py-3 capitalize">{org.planId}</td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                        {org.registrationDate}
                      </td>
                      <td className="px-4 py-3">
                        <StatusLabel status={org.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`View details for ${org.name}`}
                            onClick={() => setDetailOrg(org)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Edit ${org.name}`}
                            onClick={() => openEdit(org)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleOrganizationStatus(org.id)}
                          >
                            {org.status === 'suspended' ? 'Activate' : 'Suspend'}
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Delete ${org.name}`}
                            onClick={() => setDeleteTarget(org)}
                          >
                            <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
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
            <DialogTitle>
              {editingOrg ? `Edit ${editingOrg.name}` : 'Create Organization'}
            </DialogTitle>
            <DialogDescription>
              Provision or update a multi-tenant organization workspace.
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
                <Label htmlFor="m-org-name">Organization Name</Label>
                <Input
                  id="m-org-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Kestrel Robotics"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-org-ind">Industry</Label>
                <Input
                  id="m-org-ind"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="m-org-owner">Owner Name</Label>
                <Input
                  id="m-org-owner"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Jordan Blake"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-org-email">Owner Email</Label>
                <Input
                  id="m-org-email"
                  type="email"
                  value={ownerEmail}
                  onChange={(e) => setOwnerEmail(e.target.value)}
                  placeholder="jordan@kestrel.demo"
                  required
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5">
                <Label htmlFor="m-org-plan">Subscription Plan</Label>
                <SelectField
                  id="m-org-plan"
                  value={planId}
                  onChange={(e) => setPlanId(e.target.value as SubscriptionPlanId)}
                >
                  {state.plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (${p.priceMonthly}/mo)
                    </option>
                  ))}
                </SelectField>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-org-region">Region</Label>
                <SelectField
                  id="m-org-region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  <option value="US-East">US-East</option>
                  <option value="US-West">US-West</option>
                  <option value="EU-Central">EU-Central</option>
                  <option value="UK-London">UK-London</option>
                  <option value="AP-Tokyo">AP-Tokyo</option>
                </SelectField>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-org-status">Status</Label>
                <SelectField
                  id="m-org-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as OrganizationStatus)}
                >
                  <option value="active">Active</option>
                  <option value="trial">Trial</option>
                  <option value="suspended">Suspended</option>
                </SelectField>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingOrg ? 'Save Changes' : 'Create Organization'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Organization Detail Modal */}
      <Dialog open={Boolean(detailOrg)} onOpenChange={(o) => !o && setDetailOrg(null)}>
        <DialogContent>
          {detailOrg && (
            <>
              <DialogHeader>
                <DialogTitle>{detailOrg.name}</DialogTitle>
                <DialogDescription>
                  Tenant ID: <span className="font-mono">{detailOrg.id}</span> · {detailOrg.industry}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-3 rounded-md border border-slate-200 p-4 dark:border-slate-800">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Owner</p>
                    <p className="font-medium">{detailOrg.ownerName}</p>
                    <p className="text-xs text-slate-500">{detailOrg.ownerEmail}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Subscription</p>
                    <p className="font-medium capitalize">{detailOrg.planId}</p>
                    <StatusLabel status={detailOrg.status} />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Team Members</p>
                    <p className="font-mono font-semibold tabular-nums">
                      {getOrgUsers(state, detailOrg.id).length}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Active Projects</p>
                    <p className="font-mono font-semibold tabular-nums">
                      {getOrgProjects(state, detailOrg.id).length}
                    </p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailOrg(null)}>
                  Close
                </Button>
                <Button
                  onClick={() => {
                    switchActiveOrganization(detailOrg.id);
                    setDetailOrg(null);
                    navigate('/org');
                  }}
                >
                  <ExternalLink className="h-4 w-4" />
                  Inspect Workspace
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.name ?? 'organization'}?`}
        description="This removes the organization and all associated tenant users, projects, and tasks from local demo storage."
        confirmLabel="Delete Organization"
        destructive
        onConfirm={() => {
          if (deleteTarget) deleteOrganization(deleteTarget.id);
        }}
      />
    </WorkspaceLayout>
  );
}
