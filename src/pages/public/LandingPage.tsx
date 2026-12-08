import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, ShieldCheck } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import {
  computePlatformKpis,
  formatCurrency,
  getHomeRouteForRole,
  getOrgProjects,
  getOrgTasks,
  getOrgUsers,
} from '@/src/lib/domain';
import { PublicFooter, PublicNavbar } from '@/src/components/shared/PublicChrome';
import { MonthlyRevenueChart } from '@/src/components/shared/Charts';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';

const FAQS = [
  {
    q: 'How does NEXORA enforce tenant isolation across organizations?',
    a: 'Every user belongs to a single organization scope (except the platform Super Admin). Selectors and workspace actions filter projects, tasks, team members, invoices, and notifications by the active tenant identifier so cross-organization records are never exposed.',
  },
  {
    q: 'Can I explore all three user roles without creating an account?',
    a: 'Yes. Open the Sign In screen and choose Super Admin (admin@nexora.demo), Organization Admin (manager@acme.demo), or Normal User (user@acme.demo) to enter each workspace immediately.',
  },
  {
    q: 'Are subscription payments and invoices live financial transactions?',
    a: 'No. All subscription changes, invoice history records, and payment statuses in this portfolio application are simulated locally and persisted in your browser storage.',
  },
  {
    q: 'What happens if an organization exceeds its Starter plan limits?',
    a: 'Starter workspaces cap at 5 team members and 3 active projects. Attempting to add a sixth member or fourth project displays an actionable upgrade prompt.',
  },
];

const DEMO_TESTIMONIALS = [
  {
    quote:
      'Before moving regional hub operations onto NEXORA, our dispatch leads tracked tasks across four disconnected spreadsheets. Consolidating projects and permissions cut weekly status handoffs by 6 hours per manager.',
    name: 'Elena Rostova (Demo Story)',
    role: 'VP of Operations',
    company: 'Acme Logistics',
    avatar: '/src/assets/images/avatar_exec_elena_1796752093831.jpg',
  },
  {
    quote:
      'Strict tenant boundaries let our engineering and compliance teams collaborate inside a single workspace without exposing clinic records across divisions. Onboarding new coordinators now takes under ten minutes.',
    name: 'Priya Nair (Demo Story)',
    role: 'Chief Clinical Officer',
    company: 'Northwind Health',
    avatar: '/src/assets/images/avatar_exec_priya_1796752063839.jpg',
  },
  {
    quote:
      'Switching between Kanban sprint execution and tabular project tracking keeps field engineers focused on due dates without extra meeting overhead.',
    name: 'Marcus Chen (Demo Story)',
    role: 'Lead Systems Engineer',
    company: 'Acme Logistics',
    avatar: '/src/assets/images/avatar_exec_marcus_1796752094350.jpg',
  },
];

export function LandingPage() {
  const { state, loginAsDemo } = useApp();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const kpis = computePlatformKpis(state);
  const acmeProjects = getOrgProjects(state, 'org_acme');
  const acmeTasks = getOrgTasks(state, 'org_acme');
  const acmeUsers = getOrgUsers(state, 'org_acme');

  const handleQuickDemo = (email: string) => {
    const user = loginAsDemo(email);
    if (user) {
      navigate(getHomeRouteForRole(user.role));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PublicNavbar />

      <main>
        {/* Hero Split */}
        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
              <div className="space-y-5">
                <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
                  NEXORA · Business Management Cloud
                </p>
                <h1 className="font-display text-4xl font-bold tracking-tight text-balance text-slate-900 sm:text-5xl leading-[1.1] dark:text-white">
                  One Platform. Every Team. Total Control.
                </h1>
                <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Run multi-tenant organizations, project Kanban delivery, role-scoped permissions, and recurring subscription billing from one unified workspace.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="lg" onClick={() => navigate('/register')}>
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate('/login')}
                >
                  Explore Demo Accounts
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
                <div>
                  <p className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {kpis.totalOrganizations}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Active &amp; Trial Tenants
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {kpis.activeUsers}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Role-Scoped Members
                  </p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold tabular-nums text-slate-900 dark:text-white">
                    3 Roles
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Isolated Workspaces
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] overflow-hidden rounded-lg border border-slate-200 bg-slate-200 dark:border-slate-800 dark:bg-slate-900">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_enterprise_cloud_1796752062520.jpg"
                    alt="Modern operations team collaborating inside NEXORA enterprise workspace"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover lg:h-full"
                  />
                ) : (
                  <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-8 text-center">
                    <ShieldCheck className="h-10 w-10 text-blue-600" />
                    <p className="mt-3 font-display text-base font-semibold">
                      NEXORA Multi-Tenant Workspace
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Live Dashboard Preview */}
        <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  Live Dashboard Preview
                </p>
                <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                  Inspect each role before signing in
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Switch perspectives below to preview real workspace metrics, then launch directly into the interactive application.
                </p>
              </div>
              <Button variant="outline" onClick={() => navigate('/login')}>
                Open Full Login Selector
              </Button>
            </div>

            <Tabs defaultValue="super_admin" className="space-y-4">
              <TabsList>
                <TabsTrigger value="super_admin">Super Admin Console</TabsTrigger>
                <TabsTrigger value="org_admin">Organization Workspace</TabsTrigger>
                <TabsTrigger value="user">Team Member View</TabsTrigger>
              </TabsList>

              <TabsContent value="super_admin">
                <Card className="p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Platform Revenue &amp; Tenant Governance
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Account: admin@nexora.demo · Cross-tenant oversight &amp; plan catalog
                      </p>
                    </div>
                    <Button size="sm" onClick={() => handleQuickDemo('admin@nexora.demo')}>
                      Launch Super Admin
                    </Button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-4">
                    <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Monthly Recurring Revenue</p>
                      <p className="mt-1 font-display text-xl font-semibold tabular-nums">
                        {formatCurrency(kpis.monthlyRecurringRevenue)}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Total Organizations</p>
                      <p className="mt-1 font-display text-xl font-semibold tabular-nums">
                        {kpis.totalOrganizations}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Active Users</p>
                      <p className="mt-1 font-display text-xl font-semibold tabular-nums">
                        {kpis.activeUsers}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Revenue Growth</p>
                      <p className="mt-1 font-display text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                        +{kpis.growthPercentage}%
                      </p>
                    </div>
                  </div>
                  <MonthlyRevenueChart data={state.monthlyHistory} />
                </Card>
              </TabsContent>

              <TabsContent value="org_admin">
                <Card className="p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Acme Logistics · Isolated Tenant Workspace
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Account: manager@acme.demo · Projects, Kanban board, team, and simulated billing
                      </p>
                    </div>
                    <Button size="sm" onClick={() => handleQuickDemo('manager@acme.demo')}>
                      Launch Org Admin
                    </Button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Tenant Projects</p>
                      <p className="mt-1 font-display text-xl font-semibold tabular-nums">
                        {acmeProjects.length}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Open &amp; Active Tasks</p>
                      <p className="mt-1 font-display text-xl font-semibold tabular-nums">
                        {acmeTasks.length}
                      </p>
                    </div>
                    <div className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Organization Team</p>
                      <p className="mt-1 font-display text-xl font-semibold tabular-nums">
                        {acmeUsers.length} members
                      </p>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-md dark:divide-slate-800 dark:border-slate-800">
                    {acmeProjects.map((prj) => (
                      <div
                        key={prj.id}
                        className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">{prj.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Due {prj.dueDate} · {prj.assignedMemberIds.length} assignees
                          </p>
                        </div>
                        <span className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                          {prj.progress}% complete
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              </TabsContent>

              <TabsContent value="user">
                <Card className="p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Marcus Chen · Scoped Contributor Queue
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Account: user@acme.demo · Assigned tasks, projects, notifications, and profile
                      </p>
                    </div>
                    <Button size="sm" onClick={() => handleQuickDemo('user@acme.demo')}>
                      Launch Normal User
                    </Button>
                  </div>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-md dark:divide-slate-800 dark:border-slate-800">
                    {acmeTasks
                      .filter((t) => t.assigneeId === 'usr_acme_user')
                      .map((task) => (
                        <div
                          key={task.id}
                          className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 text-sm"
                        >
                          <div>
                            <p className="font-medium text-slate-900 dark:text-slate-100">{task.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Priority: {task.priority} · Due {task.dueDate}
                            </p>
                          </div>
                          <span className="font-mono text-xs text-blue-700 dark:text-blue-400">
                            {task.status.replace('_', ' ')}
                          </span>
                        </div>
                      ))}
                  </div>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </section>

        {/* Core Capabilities Bento Grid */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              Platform Architecture
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Built for multi-tenant isolation and operational speed
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <Card className="p-6 md:col-span-2 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  01. Tenant Isolation &amp; Role Access Control
                </p>
                <h3 className="font-display text-lg font-semibold">
                  Dedicated workspaces for Super Admins, Organization Admins, and Team Members
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Every tenant receives an isolated project ledger, team directory, notification stream, and billing history. Organization admins manage their own teams, while normal users only view assigned deliverables.
                </p>
              </div>
              <div className="grid gap-3 border-t border-slate-200 pt-4 text-xs sm:grid-cols-3 dark:border-slate-800">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">Super Admin</p>
                  <p className="text-slate-500 dark:text-slate-400">Cross-tenant oversight &amp; revenue</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">Organization Admin</p>
                  <p className="text-slate-500 dark:text-slate-400">Projects, teams &amp; plan billing</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">Normal User</p>
                  <p className="text-slate-500 dark:text-slate-400">Assigned tasks &amp; profile preferences</p>
                </div>
              </div>
            </Card>

            <Card className="p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  02. Kanban &amp; List Execution
                </p>
                <h3 className="font-display text-lg font-semibold">
                  Live project progress synced from task states
                </h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Drag or move tasks across To Do, In Progress, In Review, and Done columns. Project completion recalculates automatically.
                </p>
              </div>
              <Link
                to="/features"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Explore all modules <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>

            <Card className="p-6 space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                03. Plan Governance
              </p>
              <h3 className="font-display text-lg font-semibold">
                Tiered member &amp; project enforcement
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Starter, Professional, and Enterprise limits automatically guard team invites and project creation with instant simulated plan upgrades.
              </p>
            </Card>

            <Card className="p-6 md:col-span-2 space-y-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                04. Real-Time Audit Trail &amp; Notifications
              </p>
              <h3 className="font-display text-lg font-semibold">
                Actionable activity logs and tenant-scoped notification feeds
              </h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Track tenant onboarding, role assignments, task updates, and simulated invoice settlements with read/unread state and persistent browser storage.
              </p>
            </Card>
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                How It Works
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                From tenant onboarding to daily execution in three steps
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01. Provision Organization',
                  body: 'Register a new tenant or create an organization from the Super Admin console with a dedicated ID, region, and initial subscription plan.',
                },
                {
                  step: '02. Invite & Scope Roles',
                  body: 'Organization admins add team members, assign roles, and enforce security settings like two-factor policies within their plan quota.',
                },
                {
                  step: '03. Deliver & Track Revenue',
                  body: 'Teams manage projects via Kanban and list views while platform owners monitor MRR, active subscriptions, and cross-tenant analytics.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-slate-200 bg-slate-50/70 p-6 space-y-2 dark:border-slate-800 dark:bg-slate-900"
                >
                  <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {item.step}
                  </p>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Subscription Plans
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                Transparent monthly tiers for growing organizations
              </h2>
            </div>
            <Link
              to="/pricing"
              className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Compare full plan matrix
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {state.plans.map((plan) => {
              const featured = plan.id === 'professional';
              return (
                <Card
                  key={plan.id}
                  className={
                    featured
                      ? 'flex flex-col justify-between border-blue-600 p-6 dark:border-blue-500'
                      : 'flex flex-col justify-between p-6'
                  }
                >
                  <div className="space-y-4">
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-display text-lg font-semibold">{plan.name}</h3>
                      {featured && (
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{plan.tagline}</p>
                    <div className="flex items-baseline gap-1">
                      <span className="font-display text-3xl font-bold tabular-nums">
                        ${plan.priceMonthly}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">/ month</span>
                    </div>
                    <ul className="space-y-2.5 border-t border-slate-200 pt-4 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Button
                    className="mt-6 w-full"
                    variant={featured ? 'default' : 'outline'}
                    onClick={() => navigate(`/register?plan=${plan.id}`)}
                  >
                    Start with {plan.name}
                  </Button>
                </Card>
              );
            })}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Note: Billing plans and invoices are simulated locally for this portfolio demonstration.
          </p>
        </section>

        {/* Fictional Demo Testimonials */}
        <section className="border-y border-slate-200 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Customer Perspectives (Fictional Demo Organizations)
              </p>
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
                How multi-tenant teams run daily operations
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {DEMO_TESTIMONIALS.map((item) => (
                <Card key={item.name} className="flex flex-col justify-between p-6 space-y-5">
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    “{item.quote}”
                  </p>
                  <div className="flex items-center gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Avatar name={item.name} src={item.avatar} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.role} · {item.company}
                      </p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="mx-auto max-w-4xl px-4 py-16 sm:px-6 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">FAQ</p>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Common architecture &amp; demo questions
            </h2>
          </div>

          <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:hover:bg-slate-800/50 cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
