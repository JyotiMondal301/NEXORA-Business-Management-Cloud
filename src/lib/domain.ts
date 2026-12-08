import type {
  ActivityLog,
  AppNotification,
  AppState,
  Invoice,
  Organization,
  Project,
  SubscriptionPlan,
  SubscriptionPlanId,
  Task,
  TaskStatus,
  User,
  UserRole,
} from '../types/saas';

/**
 * Resolves the authoritative tenant context for a user.
 * - `org_admin` and `user` are strictly locked to their own `organizationId`.
 * - `super_admin` may inspect a selected organization or view platform-wide data.
 */
export function resolveTenantId(user: User | null, requestedOrgId: string | null): string | null {
  if (!user) return null;
  if (user.role === 'super_admin') {
    return requestedOrgId;
  }
  return user.organizationId;
}

export function getOrgUsers(state: AppState, organizationId: string | null): User[] {
  if (!organizationId) return [];
  return state.users.filter((u) => u.organizationId === organizationId);
}

export function getOrgProjects(state: AppState, organizationId: string | null): Project[] {
  if (!organizationId) return [];
  return state.projects.filter((p) => p.organizationId === organizationId);
}

export function getOrgTasks(state: AppState, organizationId: string | null): Task[] {
  if (!organizationId) return [];
  return state.tasks.filter((t) => t.organizationId === organizationId);
}

export function getOrgInvoices(state: AppState, organizationId: string | null): Invoice[] {
  if (!organizationId) return [];
  return state.invoices.filter((inv) => inv.organizationId === organizationId);
}

export function getOrgNotifications(
  state: AppState,
  user: User | null,
): AppNotification[] {
  if (!user) return [];
  if (user.role === 'super_admin') {
    return state.notifications;
  }
  return state.notifications.filter(
    (n) =>
      n.organizationId === user.organizationId &&
      (!n.targetUserId || n.targetUserId === user.id),
  );
}

export function getOrgActivityLogs(
  state: AppState,
  user: User | null,
): ActivityLog[] {
  if (!user) return [];
  if (user.role === 'super_admin') {
    return state.activityLogs;
  }
  return state.activityLogs.filter((log) => log.organizationId === user.organizationId);
}

export function getUserAssignedProjects(state: AppState, user: User | null): Project[] {
  if (!user || !user.organizationId) return [];
  return state.projects.filter(
    (p) =>
      p.organizationId === user.organizationId &&
      (user.role === 'org_admin' || p.assignedMemberIds.includes(user.id)),
  );
}

export function getUserAssignedTasks(state: AppState, user: User | null): Task[] {
  if (!user || !user.organizationId) return [];
  return state.tasks.filter(
    (t) =>
      t.organizationId === user.organizationId &&
      (user.role === 'org_admin' || t.assigneeId === user.id),
  );
}

export function getHomeRouteForRole(role: UserRole): string {
  switch (role) {
    case 'super_admin':
      return '/admin';
    case 'org_admin':
      return '/org';
    case 'user':
      return '/app';
  }
}

export function canAccessPath(role: UserRole | null, pathname: string): boolean {
  if (pathname.startsWith('/admin')) {
    return role === 'super_admin';
  }
  if (pathname.startsWith('/org')) {
    return role === 'org_admin' || role === 'super_admin';
  }
  if (pathname.startsWith('/app')) {
    return role === 'user' || role === 'org_admin' || role === 'super_admin';
  }
  return true;
}

export function calculateProjectProgress(tasks: Task[], projectId: string): number {
  const projectTasks = tasks.filter((t) => t.projectId === projectId);
  if (projectTasks.length === 0) return 0;
  const weights: Record<TaskStatus, number> = {
    todo: 0,
    in_progress: 0.45,
    in_review: 0.8,
    done: 1,
  };
  const total = projectTasks.reduce((sum, task) => sum + weights[task.status], 0);
  return Math.round((total / projectTasks.length) * 100);
}

export function checkPlanMemberLimit(
  plan: SubscriptionPlan,
  currentActiveAndPendingCount: number,
): { allowed: boolean; reason?: string } {
  if (plan.maxMembers === null) return { allowed: true };
  if (currentActiveAndPendingCount >= plan.maxMembers) {
    return {
      allowed: false,
      reason: `${plan.name} plan allows up to ${plan.maxMembers} team members. Upgrade to add more.`,
    };
  }
  return { allowed: true };
}

export function checkPlanProjectLimit(
  plan: SubscriptionPlan,
  currentNonArchivedProjects: number,
): { allowed: boolean; reason?: string } {
  if (plan.maxProjects === null) return { allowed: true };
  if (currentNonArchivedProjects >= plan.maxProjects) {
    return {
      allowed: false,
      reason: `${plan.name} plan allows up to ${plan.maxProjects} active projects. Upgrade for unlimited projects.`,
    };
  }
  return { allowed: true };
}

export interface PlatformKpis {
  totalRevenue: number;
  monthlyRecurringRevenue: number;
  totalOrganizations: number;
  activeOrganizations: number;
  activeUsers: number;
  activeSubscriptions: number;
  growthPercentage: number;
}

export function computePlatformKpis(state: AppState): PlatformKpis {
  const paidInvoices = state.invoices.filter((i) => i.status === 'paid');
  const totalRevenue = paidInvoices.reduce((sum, i) => sum + i.amount, 0);

  const planPrices = new Map<SubscriptionPlanId, number>(
    state.plans.map((p) => [p.id, p.priceMonthly]),
  );

  const activeOrgs = state.organizations.filter((o) => o.status === 'active');
  const activeSubscriptions = state.organizations.filter((o) => o.status !== 'suspended').length;
  const monthlyRecurringRevenue = state.organizations
    .filter((o) => o.status === 'active')
    .reduce((sum, o) => sum + (planPrices.get(o.planId) ?? 0), 0);

  const activeUsers = state.users.filter((u) => u.status === 'active').length;

  const history = state.monthlyHistory;
  let growthPercentage = 18.4;
  if (history.length >= 2) {
    const prev = history[history.length - 2].revenue;
    const curr = history[history.length - 1].revenue;
    if (prev > 0) {
      growthPercentage = Number((((curr - prev) / prev) * 100).toFixed(1));
    }
  }

  return {
    totalRevenue,
    monthlyRecurringRevenue,
    totalOrganizations: state.organizations.length,
    activeOrganizations: activeOrgs.length,
    activeUsers,
    activeSubscriptions,
    growthPercentage,
  };
}

export function computeSubscriptionDistribution(
  state: AppState,
): Array<{ name: string; planId: SubscriptionPlanId; count: number; mrr: number }> {
  return state.plans.map((plan) => {
    const matching = state.organizations.filter(
      (org) => org.planId === plan.id && org.status !== 'suspended',
    );
    return {
      name: plan.name,
      planId: plan.id,
      count: matching.length,
      mrr: matching.length * plan.priceMonthly,
    };
  });
}

export function paginateItems<T>(
  items: T[],
  page: number,
  pageSize: number,
): { items: T[]; totalPages: number; currentPage: number; totalItems: number } {
  const safeSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    totalPages,
    currentPage,
    totalItems,
  };
}

export function filterOrganizations(
  organizations: Organization[],
  query: string,
  statusFilter: string,
  planFilter: string,
): Organization[] {
  const q = query.trim().toLowerCase();
  return organizations.filter((org) => {
    const matchesQuery =
      !q ||
      org.name.toLowerCase().includes(q) ||
      org.id.toLowerCase().includes(q) ||
      org.ownerName.toLowerCase().includes(q) ||
      org.ownerEmail.toLowerCase().includes(q) ||
      org.industry.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || org.status === statusFilter;
    const matchesPlan = planFilter === 'all' || org.planId === planFilter;
    return matchesQuery && matchesStatus && matchesPlan;
  });
}

export function filterUsers(
  users: User[],
  query: string,
  orgFilter: string,
  roleFilter: string,
): User[] {
  const q = query.trim().toLowerCase();
  return users.filter((user) => {
    const matchesQuery =
      !q ||
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.title.toLowerCase().includes(q);
    const matchesOrg =
      orgFilter === 'all' ||
      (orgFilter === 'platform' ? user.organizationId === null : user.organizationId === orgFilter);
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesQuery && matchesOrg && matchesRole;
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
}
