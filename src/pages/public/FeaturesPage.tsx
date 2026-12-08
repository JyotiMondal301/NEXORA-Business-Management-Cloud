import { useNavigate } from 'react-router-dom';
import { BarChart3, Building2, CreditCard, FolderKanban, Lock, Users } from 'lucide-react';
import { PublicFooter, PublicNavbar } from '@/src/components/shared/PublicChrome';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

const MODULES = [
  {
    icon: Building2,
    title: 'Multi-Tenant Organization Isolation',
    description:
      'Dedicated tenant boundaries ensure every organization operates on its own isolated projects, tasks, member roster, notifications, and invoice ledger.',
  },
  {
    icon: Lock,
    title: 'Role-Based Access Control',
    description:
      'Distinct Super Admin, Organization Admin, and Normal User portals route each visitor to the exact controls their role authorizes.',
  },
  {
    icon: FolderKanban,
    title: 'Kanban & List Delivery Tracking',
    description:
      'Create projects, assign team members, manage task priorities, move cards across workflow stages, and recalculate project progress in real time.',
  },
  {
    icon: CreditCard,
    title: 'Simulated Subscription & Invoicing',
    description:
      'Switch between Starter, Professional, and Enterprise tiers with automatic member/project quota checks and simulated invoice generation.',
  },
  {
    icon: Users,
    title: 'User Lifecycle Governance',
    description:
      'Search, filter by role or tenant, onboard new team members, toggle active status, and review user profiles from unified tables.',
  },
  {
    icon: BarChart3,
    title: 'Executive Revenue & Velocity Charts',
    description:
      'Track MRR growth, active users, organization registrations, and subscription tier distribution using responsive Recharts visualizations.',
  },
];

export function FeaturesPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PublicNavbar />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Capabilities
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl dark:text-white">
            Every core system required to run a multi-tenant B2B cloud
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Explore how NEXORA connects tenant provisioning, project execution, role permissions, and billing analytics.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <Card key={mod.title} className="p-6 space-y-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-blue-600 dark:border-slate-800 dark:bg-slate-950 dark:text-blue-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display text-base font-semibold">{mod.title}</h2>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {mod.description}
                </p>
              </Card>
            );
          })}
        </div>

        <Card className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold">
              Test every role in the live demo workspace
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Sign in instantly as Super Admin, Organization Admin, or Normal User.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={() => navigate('/pricing')}>
              View Pricing
            </Button>
            <Button onClick={() => navigate('/login')}>Explore Demo Accounts</Button>
          </div>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}
