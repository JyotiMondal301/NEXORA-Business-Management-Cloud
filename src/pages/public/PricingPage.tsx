import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { PublicFooter, PublicNavbar } from '@/src/components/shared/PublicChrome';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';

export function PricingPage() {
  const { state } = useApp();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PublicNavbar />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            Pricing &amp; Plans
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl dark:text-white">
            Predictable pricing as your organizations scale
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400">
            Every workspace includes tenant data isolation, Kanban task management, and role-based permissions. Billing is simulated for this portfolio demo.
          </p>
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
                    <h2 className="font-display text-xl font-semibold">{plan.name}</h2>
                    {featured && (
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{plan.tagline}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="font-display text-4xl font-bold tabular-nums">
                      ${plan.priceMonthly}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">/ month</span>
                  </div>
                  <ul className="space-y-2.5 border-t border-slate-200 pt-4 text-sm dark:border-slate-800">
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
                  Choose {plan.name}
                </Button>
              </Card>
            );
          })}
        </div>

        {/* Comparison Table */}
        <Card className="overflow-hidden">
          <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold">Plan Limits Comparison</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
                <tr>
                  <th className="px-6 py-3">Capability</th>
                  {state.plans.map((p) => (
                    <th key={p.id} className="px-6 py-3">
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                <tr>
                  <td className="px-6 py-3 font-medium">Monthly Rate (Simulated)</td>
                  {state.plans.map((p) => (
                    <td key={p.id} className="px-6 py-3 font-mono tabular-nums">
                      ${p.priceMonthly}/mo
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium">Team Members</td>
                  {state.plans.map((p) => (
                    <td key={p.id} className="px-6 py-3 tabular-nums">
                      {p.maxMembers === null ? 'Unlimited' : `Up to ${p.maxMembers}`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium">Active Projects</td>
                  {state.plans.map((p) => (
                    <td key={p.id} className="px-6 py-3 tabular-nums">
                      {p.maxProjects === null ? 'Unlimited' : `Up to ${p.maxProjects}`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium">Analytics Tier</td>
                  {state.plans.map((p) => (
                    <td key={p.id} className="px-6 py-3">
                      {p.analyticsLevel}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-6 py-3 font-medium">Support Level</td>
                  {state.plans.map((p) => (
                    <td key={p.id} className="px-6 py-3 text-xs text-slate-600 dark:text-slate-400">
                      {p.supportTier}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}
