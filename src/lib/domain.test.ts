import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_APP_STATE } from './seedData';
import {
  calculateProjectProgress,
  canAccessPath,
  checkPlanMemberLimit,
  checkPlanProjectLimit,
  computePlatformKpis,
  computeSubscriptionDistribution,
  filterOrganizations,
  filterUsers,
  getHomeRouteForRole,
  getOrgInvoices,
  getOrgProjects,
  getOrgTasks,
  getOrgUsers,
  getUserAssignedProjects,
  getUserAssignedTasks,
  paginateItems,
  resolveTenantId,
} from './domain';

test('tenant isolation locks org_admin and normal user to their own organizationId', () => {
  const acmeAdmin = INITIAL_APP_STATE.users.find((u) => u.email === 'manager@acme.demo')!;
  const superAdmin = INITIAL_APP_STATE.users.find((u) => u.email === 'admin@nexora.demo')!;

  assert.equal(resolveTenantId(acmeAdmin, 'org_northwind'), 'org_acme');
  assert.equal(resolveTenantId(superAdmin, 'org_northwind'), 'org_northwind');
  assert.equal(resolveTenantId(null, 'org_acme'), null);
});

test('organization selectors never leak cross-tenant projects, tasks, users, or invoices', () => {
  const acmeProjects = getOrgProjects(INITIAL_APP_STATE, 'org_acme');
  const nwProjects = getOrgProjects(INITIAL_APP_STATE, 'org_northwind');
  assert.ok(acmeProjects.every((p) => p.organizationId === 'org_acme'));
  assert.ok(nwProjects.every((p) => p.organizationId === 'org_northwind'));
  assert.equal(
    acmeProjects.some((p) => p.organizationId === 'org_northwind'),
    false,
  );

  const acmeTasks = getOrgTasks(INITIAL_APP_STATE, 'org_acme');
  assert.ok(acmeTasks.length > 0);
  assert.ok(acmeTasks.every((t) => t.organizationId === 'org_acme'));

  const acmeUsers = getOrgUsers(INITIAL_APP_STATE, 'org_acme');
  assert.ok(acmeUsers.every((u) => u.organizationId === 'org_acme'));

  const acmeInvoices = getOrgInvoices(INITIAL_APP_STATE, 'org_acme');
  assert.ok(acmeInvoices.every((i) => i.organizationId === 'org_acme'));
});

test('normal user selectors restrict tasks and projects to assigned items within tenant', () => {
  const normalUser = INITIAL_APP_STATE.users.find((u) => u.email === 'user@acme.demo')!;
  const assignedTasks = getUserAssignedTasks(INITIAL_APP_STATE, normalUser);
  const assignedProjects = getUserAssignedProjects(INITIAL_APP_STATE, normalUser);

  assert.ok(assignedTasks.length > 0);
  assert.ok(assignedTasks.every((t) => t.assigneeId === normalUser.id && t.organizationId === 'org_acme'));
  assert.ok(assignedProjects.every((p) => p.assignedMemberIds.includes(normalUser.id)));
});

test('role-based access control routes and guards enforce boundaries', () => {
  assert.equal(getHomeRouteForRole('super_admin'), '/admin');
  assert.equal(getHomeRouteForRole('org_admin'), '/org');
  assert.equal(getHomeRouteForRole('user'), '/app');

  assert.equal(canAccessPath('super_admin', '/admin/organizations'), true);
  assert.equal(canAccessPath('org_admin', '/admin/organizations'), false);
  assert.equal(canAccessPath('user', '/admin'), false);
  assert.equal(canAccessPath('user', '/org/billing'), false);
  assert.equal(canAccessPath('user', '/app/tasks'), true);
  assert.equal(canAccessPath('org_admin', '/org/projects'), true);
});

test('project progress calculates weighted task completion accurately', () => {
  const progress = calculateProjectProgress(INITIAL_APP_STATE.tasks, 'prj_acme_1');
  // prj_acme_1 has: done (1), in_progress (0.45), in_review (0.8), todo (0) => 2.25 / 4 = 56%
  assert.equal(progress, 56);
  assert.equal(calculateProjectProgress(INITIAL_APP_STATE.tasks, 'non_existent'), 0);
});

test('subscription plan limits enforce member and project caps', () => {
  const starter = INITIAL_APP_STATE.plans.find((p) => p.id === 'starter')!;
  const enterprise = INITIAL_APP_STATE.plans.find((p) => p.id === 'enterprise')!;

  assert.equal(checkPlanMemberLimit(starter, 4).allowed, true);
  assert.equal(checkPlanMemberLimit(starter, 5).allowed, false);
  assert.equal(checkPlanProjectLimit(starter, 3).allowed, false);

  assert.equal(checkPlanMemberLimit(enterprise, 500).allowed, true);
  assert.equal(checkPlanProjectLimit(enterprise, 500).allowed, true);
});

test('platform KPIs, distribution, filters, and pagination produce deterministic results', () => {
  const kpis = computePlatformKpis(INITIAL_APP_STATE);
  assert.equal(kpis.totalOrganizations, 6);
  assert.equal(kpis.activeOrganizations, 4);
  assert.ok(kpis.monthlyRecurringRevenue > 0);
  assert.ok(kpis.totalRevenue > 0);

  const dist = computeSubscriptionDistribution(INITIAL_APP_STATE);
  assert.equal(dist.length, 3);

  const filteredOrgs = filterOrganizations(INITIAL_APP_STATE.organizations, 'acme', 'all', 'all');
  assert.equal(filteredOrgs.length, 1);
  assert.equal(filteredOrgs[0].id, 'org_acme');

  const filteredUsers = filterUsers(INITIAL_APP_STATE.users, '', 'org_acme', 'user');
  assert.ok(filteredUsers.length >= 3);
  assert.ok(filteredUsers.every((u) => u.organizationId === 'org_acme' && u.role === 'user'));

  const paged = paginateItems([1, 2, 3, 4, 5, 6, 7], 2, 3);
  assert.deepEqual(paged.items, [4, 5, 6]);
  assert.equal(paged.totalPages, 3);
  assert.equal(paged.currentPage, 2);
});
