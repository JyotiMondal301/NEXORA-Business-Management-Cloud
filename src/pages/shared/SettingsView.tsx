import { useState } from 'react';
import { useApp } from '@/src/context/AppContext';
import { WorkspaceLayout } from '@/src/components/shared/WorkspaceLayout';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';
import { Card } from '@/src/components/ui/card';
import { Input, Label, SelectField } from '@/src/components/ui/input';
import { Switch } from '@/src/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';

export function SettingsView({
  mode,
}: {
  mode: 'super_admin' | 'org_admin' | 'user';
}) {
  const {
    state,
    currentUser,
    activeOrganization,
    setTheme,
    updateCurrentProfile,
    changeCurrentPassword,
    updateOrganization,
    updatePlatformSettings,
  } = useApp();

  // Personal Profile
  const [name, setName] = useState(currentUser?.name ?? '');
  const [title, setTitle] = useState(currentUser?.title ?? '');

  // Password Change
  const [currPwd, setCurrPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');

  // Organization Info
  const [orgName, setOrgName] = useState(activeOrganization?.name ?? '');
  const [orgIndustry, setOrgIndustry] = useState(activeOrganization?.industry ?? '');
  const [orgBillingEmail, setOrgBillingEmail] = useState(activeOrganization?.billingEmail ?? '');
  const [orgRegion, setOrgRegion] = useState(activeOrganization?.region ?? 'US-East');

  // Platform Settings (Super Admin)
  const [platformName, setPlatformName] = useState(state.platformSettings.platformName);
  const [supportEmail, setSupportEmail] = useState(state.platformSettings.supportEmail);
  const [trialDays, setTrialDays] = useState(String(state.platformSettings.defaultTrialDays));
  const [retentionDays, setRetentionDays] = useState(
    String(state.platformSettings.auditRetentionDays),
  );

  if (!currentUser) return null;

  const sectionTitle =
    mode === 'super_admin'
      ? 'System Settings'
      : mode === 'org_admin'
        ? 'Organization Settings'
        : 'My Profile & Settings';

  return (
    <WorkspaceLayout sectionTitle={sectionTitle}>
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="profile">Personal Profile</TabsTrigger>
          {mode === 'org_admin' && activeOrganization && (
            <TabsTrigger value="organization">Organization Info</TabsTrigger>
          )}
          {mode === 'org_admin' && activeOrganization && (
            <TabsTrigger value="permissions">Team Permissions</TabsTrigger>
          )}
          {mode === 'super_admin' && (
            <TabsTrigger value="platform">Global Platform</TabsTrigger>
          )}
          <TabsTrigger value="security">Security &amp; Password</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="appearance">Appearance</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <Card className="p-6 max-w-2xl space-y-6">
            <div className="flex items-center gap-4">
              <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="lg" />
              <div>
                <p className="font-display text-base font-semibold">{currentUser.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {currentUser.email} · {currentUser.role.replace('_', ' ')}
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateCurrentProfile({ name: name.trim(), title: title.trim() });
              }}
              className="space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="prof-name">Full Name</Label>
                  <Input
                    id="prof-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="prof-title">Job Title</Label>
                  <Input
                    id="prof-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-email">Work Email</Label>
                <Input id="prof-email" value={currentUser.email} disabled />
              </div>
              <Button type="submit">Save Profile</Button>
            </form>
          </Card>
        </TabsContent>

        {mode === 'org_admin' && activeOrganization && (
          <TabsContent value="organization">
            <Card className="p-6 max-w-2xl space-y-5">
              <div>
                <h2 className="font-display text-base font-semibold">
                  Organization Information
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tenant ID: <code className="font-mono">{activeOrganization.id}</code>
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateOrganization(activeOrganization.id, {
                    name: orgName.trim(),
                    industry: orgIndustry.trim(),
                    billingEmail: orgBillingEmail.trim(),
                    region: orgRegion,
                  });
                }}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="org-name">Organization Name</Label>
                    <Input
                      id="org-name"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="org-ind">Industry</Label>
                    <Input
                      id="org-ind"
                      value={orgIndustry}
                      onChange={(e) => setOrgIndustry(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="org-bill">Billing Contact Email</Label>
                    <Input
                      id="org-bill"
                      type="email"
                      value={orgBillingEmail}
                      onChange={(e) => setOrgBillingEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="org-reg">Data Region</Label>
                    <SelectField
                      id="org-reg"
                      value={orgRegion}
                      onChange={(e) => setOrgRegion(e.target.value)}
                    >
                      <option value="US-East">US-East</option>
                      <option value="US-West">US-West</option>
                      <option value="EU-Central">EU-Central</option>
                      <option value="UK-London">UK-London</option>
                      <option value="AP-Tokyo">AP-Tokyo</option>
                    </SelectField>
                  </div>
                </div>
                <Button type="submit">Update Organization</Button>
              </form>
            </Card>
          </TabsContent>
        )}

        {mode === 'org_admin' && activeOrganization && (
          <TabsContent value="permissions">
            <Card className="p-6 max-w-2xl space-y-5">
              <div>
                <h2 className="font-display text-base font-semibold">Team Permissions</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Control workspace actions permitted for standard team members inside {activeOrganization.name}.
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-md border border-slate-200 p-4 dark:border-slate-800">
                <div>
                  <p className="text-sm font-medium">Allow standard users to create projects</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    When disabled, only Organization Admins may provision new projects.
                  </p>
                </div>
                <Switch
                  aria-label="Allow standard users to create projects"
                  checked={activeOrganization.allowUserProjectCreation}
                  onCheckedChange={(checked) =>
                    updateOrganization(activeOrganization.id, {
                      allowUserProjectCreation: checked,
                    })
                  }
                />
              </div>
              <div className="flex items-center justify-between gap-4 rounded-md border border-slate-200 p-4 dark:border-slate-800">
                <div>
                  <p className="text-sm font-medium">Enforce Two-Factor Authentication policy</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Require verification factors for all organization members.
                  </p>
                </div>
                <Switch
                  aria-label="Enforce Two-Factor Authentication"
                  checked={activeOrganization.enforceTwoFactor}
                  onCheckedChange={(checked) =>
                    updateOrganization(activeOrganization.id, {
                      enforceTwoFactor: checked,
                    })
                  }
                />
              </div>
            </Card>
          </TabsContent>
        )}

        {mode === 'super_admin' && (
          <TabsContent value="platform">
            <Card className="p-6 max-w-2xl space-y-5">
              <div>
                <h2 className="font-display text-base font-semibold">
                  Global Platform Configuration
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Configure tenant registration defaults, support endpoints, and retention limits.
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updatePlatformSettings({
                    platformName: platformName.trim(),
                    supportEmail: supportEmail.trim(),
                    defaultTrialDays: Number(trialDays) || 14,
                    auditRetentionDays: Number(retentionDays) || 365,
                  });
                }}
                className="space-y-4"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="plat-name">Platform Display Name</Label>
                    <Input
                      id="plat-name"
                      value={platformName}
                      onChange={(e) => setPlatformName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="plat-email">Support Email</Label>
                    <Input
                      id="plat-email"
                      type="email"
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="plat-trial">Default Trial Window (Days)</Label>
                    <Input
                      id="plat-trial"
                      type="number"
                      min={1}
                      max={90}
                      value={trialDays}
                      onChange={(e) => setTrialDays(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="plat-audit">Audit Log Retention (Days)</Label>
                    <Input
                      id="plat-audit"
                      type="number"
                      min={30}
                      max={3650}
                      value={retentionDays}
                      onChange={(e) => setRetentionDays(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-4 rounded-md border border-slate-200 p-4 dark:border-slate-800">
                  <div>
                    <p className="text-sm font-medium">Allow public organization registration</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Permit new tenants to sign up from the public registration page.
                    </p>
                  </div>
                  <Switch
                    aria-label="Allow public organization registration"
                    checked={state.platformSettings.allowSelfRegistration}
                    onCheckedChange={(checked) =>
                      updatePlatformSettings({ allowSelfRegistration: checked })
                    }
                  />
                </div>
                <Button type="submit">Save Platform Settings</Button>
              </form>
            </Card>
          </TabsContent>
        )}

        <TabsContent value="security">
          <Card className="p-6 max-w-2xl space-y-5">
            <div>
              <h2 className="font-display text-base font-semibold">Password &amp; Security</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update your local demo account password.
              </p>
            </div>
            {pwdMsg && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">{pwdMsg}</p>
            )}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setPwdMsg('');
                const res = changeCurrentPassword(currPwd, newPwd);
                if (!res.ok) {
                  setPwdMsg(res.error ?? 'Failed to change password.');
                } else {
                  setCurrPwd('');
                  setNewPwd('');
                }
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <Label htmlFor="sec-curr">Current Password</Label>
                <Input
                  id="sec-curr"
                  type="password"
                  value={currPwd}
                  onChange={(e) => setCurrPwd(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sec-new">New Password</Label>
                <Input
                  id="sec-new"
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  required
                />
              </div>
              <Button type="submit">Update Password</Button>
            </form>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card className="p-6 max-w-2xl space-y-4">
            <h2 className="font-display text-base font-semibold">Notification Preferences</h2>
            <div className="flex items-center justify-between gap-4 rounded-md border border-slate-200 p-4 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium">Task Assignments</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Receive notifications whenever a task is assigned to you.
                </p>
              </div>
              <Switch
                aria-label="Notify on task assignments"
                checked={currentUser.notifyOnTaskAssigned}
                onCheckedChange={(checked) =>
                  updateCurrentProfile({ notifyOnTaskAssigned: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-md border border-slate-200 p-4 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium">Project Milestones</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Receive updates when project statuses or due dates change.
                </p>
              </div>
              <Switch
                aria-label="Notify on project milestones"
                checked={currentUser.notifyOnProjectUpdate}
                onCheckedChange={(checked) =>
                  updateCurrentProfile({ notifyOnProjectUpdate: checked })
                }
              />
            </div>
            <div className="flex items-center justify-between gap-4 rounded-md border border-slate-200 p-4 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium">Simulated Billing &amp; Renewals</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Receive notifications when plan tiers or simulated invoices update.
                </p>
              </div>
              <Switch
                aria-label="Notify on billing updates"
                checked={currentUser.notifyOnBilling}
                onCheckedChange={(checked) =>
                  updateCurrentProfile({ notifyOnBilling: checked })
                }
              />
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="appearance">
          <Card className="p-6 max-w-2xl space-y-4">
            <div>
              <h2 className="font-display text-base font-semibold">Theme Appearance</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Choose Light or Dark mode across all workspaces.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                  state.theme === 'light'
                    ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <p className="font-display text-sm font-semibold">Light Mode</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Crisp neutral workspace canvas with high-contrast slate typography.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                  state.theme === 'dark'
                    ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <p className="font-display text-sm font-semibold">Dark Mode</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Deep slate surfaces with reduced glare for extended operational sessions.
                </p>
              </button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </WorkspaceLayout>
  );
}
