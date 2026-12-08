import { useNavigate } from 'react-router-dom';
import { Building2, CreditCard, Plus, Users } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  computePlatformKpis,
  computeSubscriptionDistribution,
  formatCurrency,
  getOrgUsers,
} from '@/src/lib/domain';
import {
  MonthlyRevenueChart,
  OrganizationRegistrationChart,
  SubscriptionPieChart,
  UserGrowthChart,
} from '@/src/components/shared/Charts';
import { KpiCard } from '@/src/components/shared/KpiCard';
import { WorkspaceLayout } from '@/src/components/shared/WorkspaceLayout';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { StatusLabel } from '@/src/components/ui/status-label';

export function AdminOverviewPage() {
  const { state, switchActiveOrganization } = useApp();
  const navigate = useNavigate();

  const kpis = computePlatformKpis(state);
  const distribution = computeSubscriptionDistribution(state);

  return (
    <WorkspaceLayout sectionTitle="Platform Overview">
      {/* Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Platform-wide telemetry across {kpis.totalOrganizations} registered tenants.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => navigate('/admin/organizations')}>
            <Plus className="h-4 w-4" />
            Manage Organizations
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/users')}>
            <Users className="h-4 w-4" />
            Manage Users
          </Button>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/plans')}>
            <CreditCard className="h-4 w-4" />
            Plans
          </Button>
        </div>
      </div>

      {/* 6 Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiCard
          label="Total Revenue"
          value={formatCurrency(kpis.totalRevenue)}
          detail="Simulated settled invoices"
        />
        <KpiCard
          label="Total Organizations"
          value={kpis.totalOrganizations}
          detail={`${kpis.activeOrganizations} active`}
        />
        <KpiCard
          label="Active Users"
          value={kpis.activeUsers}
          detail={`${state.users.length} total accounts`}
        />
        <KpiCard
          label="Active Subscriptions"
          value={kpis.activeSubscriptions}
          detail="Active &amp; trial tenants"
        />
        <KpiCard
          label="Monthly Recurring Rev"
          value={formatCurrency(kpis.monthlyRecurringRevenue)}
          detail="Current active MRR"
        />
        <KpiCard
          label="Growth Percentage"
          value={`+${kpis.growthPercentage}%`}
          delta="MoM"
          deltaPositive
          detail="vs prior month"
        />
      </div>

      {/* 4 Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 space-y-3">
          <div>
            <h2 className="font-display text-base font-semibold">Monthly Revenue (MRR)</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Simulated monthly recurring revenue progression
            </p>
          </div>
          <MonthlyRevenueChart data={state.monthlyHistory} />
        </Card>

        <Card className="p-5 space-y-3">
          <div>
            <h2 className="font-display text-base font-semibold">User Growth</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cumulative active users onboarded across tenants
            </p>
          </div>
          <UserGrowthChart data={state.monthlyHistory} />
        </Card>

        <Card className="p-5 space-y-3">
          <div>
            <h2 className="font-display text-base font-semibold">Organization Registrations</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tenant count trajectory by month
            </p>
          </div>
          <OrganizationRegistrationChart data={state.monthlyHistory} />
        </Card>

        <Card className="p-5 space-y-3">
          <div>
            <h2 className="font-display text-base font-semibold">Subscription Distribution</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Active and trial organizations by tier
            </p>
          </div>
          <SubscriptionPieChart data={distribution} />
        </Card>
      </div>

      {/* Recent Organizations, Transactions, Activities */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Recent Organizations</h2>
            <button
              type="button"
              onClick={() => navigate('/admin/organizations')}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {state.organizations.slice(0, 4).map((org) => (
              <div key={org.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-bold text-white"
                    style={{ backgroundColor: org.accentColor }}
                  >
                    {org.logoInitials}
                  </div>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        switchActiveOrganization(org.id);
                        navigate('/org');
                      }}
                      className="truncate text-sm font-medium text-slate-900 hover:text-blue-600 dark:text-slate-100 dark:hover:text-blue-400 cursor-pointer block text-left"
                    >
                      {org.name}
                    </button>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {getOrgUsers(state, org.id).length} members · {org.planId}
                    </p>
                  </div>
                </div>
                <StatusLabel status={org.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Recent Transactions</h2>
            <button
              type="button"
              onClick={() => navigate('/admin/payments')}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {state.invoices.slice(0, 4).map((inv) => (
              <div key={inv.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{inv.organizationName}</p>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {inv.invoiceNumber} · {inv.date}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-semibold tabular-nums">
                    ${inv.amount}
                  </p>
                  <StatusLabel status={inv.status} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">Recent Activity</h2>
            <button
              type="button"
              onClick={() => navigate('/admin/activity')}
              className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400 cursor-pointer"
            >
              Audit log
            </button>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {state.activityLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="py-3 first:pt-0 last:pb-0 space-y-0.5">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {log.action}: {log.target}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {log.actorName} · {new Date(log.timestamp).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </WorkspaceLayout>
  );
}

export function AdminAnalyticsPage() {
  const { state } = useApp();
  const kpis = computePlatformKpis(state);
  const distribution = computeSubscriptionDistribution(state);

  return (
    <WorkspaceLayout sectionTitle="Revenue Analytics">
      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label="Monthly Recurring Revenue"
          value={formatCurrency(kpis.monthlyRecurringRevenue)}
          delta={`+${kpis.growthPercentage}%`}
          deltaPositive
          detail="Simulated active subscriptions"
        />
        <KpiCard
          label="Annualized Run Rate"
          value={formatCurrency(kpis.monthlyRecurringRevenue * 12)}
          detail="Projected 12-month ARR"
        />
        <KpiCard
          label="Average Revenue / Tenant"
          value={formatCurrency(
            kpis.activeSubscriptions > 0
              ? Math.round(kpis.monthlyRecurringRevenue / kpis.activeSubscriptions)
              : 0,
          )}
          detail="Across paying &amp; trial orgs"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">MRR Trajectory</h2>
          <MonthlyRevenueChart data={state.monthlyHistory} />
        </Card>
        <Card className="p-5 space-y-3">
          <h2 className="font-display text-base font-semibold">Tier Revenue Split</h2>
          <SubscriptionPieChart data={distribution} />
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold">Tier Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3">Plan Tier</th>
                <th className="px-5 py-3 text-right">Organizations</th>
                <th className="px-5 py-3 text-right">Monthly MRR</th>
                <th className="px-5 py-3 text-right">Share of MRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {distribution.map((row) => {
                const totalMrr = distribution.reduce((s, r) => s + r.mrr, 0);
                const share = totalMrr > 0 ? Math.round((row.mrr / totalMrr) * 100) : 0;
                return (
                  <tr key={row.planId}>
                    <td className="px-5 py-3 font-medium">
                      <span className="inline-flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-slate-400" />
                        {row.name}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">{row.count}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">
                      ${row.mrr}/mo
                    </td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums">{share}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </WorkspaceLayout>
  );
}
