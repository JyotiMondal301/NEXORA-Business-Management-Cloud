import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, UserCheck, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '@/src/context/AppContext';
import { getHomeRouteForRole } from '@/src/lib/domain';
import type { SubscriptionPlanId } from '@/src/types/saas';
import { PublicNavbar } from '@/src/components/shared/PublicChrome';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, SelectField } from '@/src/components/ui/input';

const DEMO_ACCOUNTS = [
  {
    roleLabel: 'Super Admin',
    description: 'Platform owner · Manage all tenants, plans, revenue, and system logs',
    email: 'admin@nexora.demo',
    icon: Shield,
  },
  {
    roleLabel: 'Organization Admin',
    description: 'Acme Logistics · Manage tenant projects, tasks, team, and billing',
    email: 'manager@acme.demo',
    icon: Users,
  },
  {
    roleLabel: 'Normal User',
    description: 'Acme Logistics · View assigned tasks, projects, team, and profile',
    email: 'user@acme.demo',
    icon: UserCheck,
  },
];

export function LoginPage() {
  const { login, loginAsDemo } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('manager@acme.demo');
  const [password, setPassword] = useState('Demo123!');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    const res = login(email, password);
    if (!res.ok || !res.user) {
      setError(res.error ?? 'Unable to sign in.');
      return;
    }
    navigate(getHomeRouteForRole(res.user.role));
  };

  const handleQuickDemo = (demoEmail: string) => {
    const user = loginAsDemo(demoEmail);
    if (user) {
      navigate(getHomeRouteForRole(user.role));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PublicNavbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Standard Login Form */}
          <Card className="p-6 sm:p-8 lg:col-span-6 space-y-6">
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-bold tracking-tight">
                Sign in to NEXORA
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Enter your workspace credentials or pick a preloaded demo role.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email">Work Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.demo"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="login-password">Password</Label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
              </div>

              <Button type="submit" className="w-full">
                Sign In
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              Need a new tenant workspace?{' '}
              <Link
                to="/register"
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Create an organization
              </Link>
            </p>
          </Card>

          {/* Demo Account Selector */}
          <Card className="p-6 sm:p-8 lg:col-span-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-semibold">
                Instant Demo Account Selector
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Explore multi-tenant isolation and role-based interfaces in one click. Password for all demo accounts:{' '}
                <code className="font-mono text-slate-800 dark:text-slate-200">Demo123!</code>
              </p>
            </div>

            <div className="space-y-3">
              {DEMO_ACCOUNTS.map((acct) => {
                const Icon = acct.icon;
                return (
                  <div
                    key={acct.email}
                    className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {acct.roleLabel}
                        </p>
                        <p className="font-mono text-xs text-blue-600 dark:text-blue-400">
                          {acct.email}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {acct.description}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleQuickDemo(acct.email)}
                      className="shrink-0"
                    >
                      Enter Role
                    </Button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}

export function RegisterPage() {
  const { state, registerOrganization } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialPlan = (params.get('plan') as SubscriptionPlanId) || 'professional';

  const [organizationName, setOrganizationName] = useState('');
  const [industry, setIndustry] = useState('Operations');
  const [ownerName, setOwnerName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [planId, setPlanId] = useState<SubscriptionPlanId>(
    ['starter', 'professional', 'enterprise'].includes(initialPlan)
      ? initialPlan
      : 'professional',
  );
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!organizationName.trim() || !ownerName.trim() || !email.trim()) {
      setError('All organization and administrator fields are required.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    const res = registerOrganization({
      organizationName,
      industry,
      ownerName,
      email,
      password,
      planId,
    });
    if (!res.ok || !res.user) {
      setError(res.error ?? 'Could not register organization.');
      return;
    }
    navigate(getHomeRouteForRole(res.user.role));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PublicNavbar />
      <main className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <Card className="p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Create your organization
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Provision an isolated tenant workspace in seconds.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reg-org">Organization Name</Label>
              <Input
                id="reg-org"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="e.g. Kestrel Robotics"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="reg-industry">Industry</Label>
                <Input
                  id="reg-industry"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="Logistics"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-plan">Subscription Tier</Label>
                <SelectField
                  id="reg-plan"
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
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-owner">Administrator Full Name</Label>
              <Input
                id="reg-owner"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="Jordan Blake"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-email">Work Email</Label>
              <Input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@kestrel.demo"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Password</Label>
              <Input
                id="reg-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                required
              />
            </div>

            <Button type="submit" className="w-full">
              Provision Tenant Workspace
            </Button>
          </form>

          <p className="text-center text-xs text-slate-500 dark:text-slate-400">
            Already have a workspace?{' '}
            <Link
              to="/login"
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Sign in
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    toast.success('Simulated reset link prepared');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <PublicNavbar />
      <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <Card className="p-6 sm:p-8 space-y-5">
          {submitted ? (
            <div className="space-y-4">
              <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              <h1 className="font-display text-xl font-bold">Reset instructions queued</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                In a live deployment, password reset instructions would be dispatched to{' '}
                <span className="font-medium text-slate-900 dark:text-white">{email}</span>. For this local demo, you can sign in using <code className="font-mono">Demo123!</code>.
              </p>
              <Link
                to="/login"
                className="inline-flex h-10 w-full items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h1 className="font-display text-2xl font-bold tracking-tight">
                  Reset your password
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Enter the email associated with your NEXORA account.
                </p>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="reset-email">Work Email</Label>
                  <Input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.demo"
                    required
                  />
                </div>
                <Button type="submit" className="w-full">
                  Send Reset Instructions
                </Button>
              </form>
              <p className="text-center text-xs text-slate-500 dark:text-slate-400">
                Remembered your password?{' '}
                <Link
                  to="/login"
                  className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Back to Sign In
                </Link>
              </p>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
