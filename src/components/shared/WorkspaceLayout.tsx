import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CheckSquare,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RotateCcw,
  Settings,
  ShieldCheck,
  Sun,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { getOrgNotifications } from '@/src/lib/domain';
import { cn } from '@/src/lib/utils';
import { Avatar } from '@/src/components/ui/avatar';
import { Button } from '@/src/components/ui/button';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const SUPER_ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Organizations', to: '/admin/organizations', icon: Building2 },
  { label: 'Users', to: '/admin/users', icon: Users },
  { label: 'Subscription Plans', to: '/admin/plans', icon: ShieldCheck },
  { label: 'Payments', to: '/admin/payments', icon: CreditCard },
  { label: 'Revenue Analytics', to: '/admin/analytics', icon: BarChart3 },
  { label: 'Activity Logs', to: '/admin/activity', icon: Activity },
  { label: 'System Settings', to: '/admin/settings', icon: Settings },
];

const ORG_ADMIN_NAV: NavItem[] = [
  { label: 'Overview', to: '/org', icon: LayoutDashboard, end: true },
  { label: 'Projects', to: '/org/projects', icon: FolderKanban },
  { label: 'Tasks', to: '/org/tasks', icon: CheckSquare },
  { label: 'Team Members', to: '/org/team', icon: Users },
  { label: 'Analytics', to: '/org/analytics', icon: BarChart3 },
  { label: 'Notifications', to: '/org/notifications', icon: Bell },
  { label: 'Billing', to: '/org/billing', icon: CreditCard },
  { label: 'Settings', to: '/org/settings', icon: Settings },
];

const USER_NAV: NavItem[] = [
  { label: 'My Tasks', to: '/app', icon: CheckSquare, end: true },
  { label: 'My Projects', to: '/app/projects', icon: FolderKanban },
  { label: 'Team', to: '/app/team', icon: Users },
  { label: 'Notifications', to: '/app/notifications', icon: Bell },
  { label: 'My Profile', to: '/app/profile', icon: UserIcon },
];

export function WorkspaceLayout({
  sectionTitle,
  children,
}: {
  sectionTitle: string;
  children: React.ReactNode;
}) {
  const {
    state,
    currentUser,
    activeOrganization,
    toggleTheme,
    logout,
    switchActiveOrganization,
    resetDemoData,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  if (!currentUser) return null;

  const isAdminArea = location.pathname.startsWith('/admin');
  const isOrgArea = location.pathname.startsWith('/org');

  const navItems = isAdminArea
    ? SUPER_ADMIN_NAV
    : isOrgArea
      ? ORG_ADMIN_NAV
      : USER_NAV;

  const notifications = getOrgNotifications(state, currentUser);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const notificationTarget = isAdminArea
    ? '/admin/activity'
    : isOrgArea
      ? '/org/notifications'
      : '/app/notifications';

  const roleLabel =
    currentUser.role === 'super_admin'
      ? 'Super Admin'
      : currentUser.role === 'org_admin'
        ? 'Organization Admin'
        : 'Team Member';

  const breadcrumbRoot = isAdminArea
    ? 'Platform Admin'
    : activeOrganization?.name ?? 'Workspace';

  const sidebarContent = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-200 dark:bg-slate-950 dark:border-r dark:border-slate-800">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap"
        >
          NEXORA
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {currentUser.role === 'super_admin' && (
        <div className="border-b border-slate-800 px-4 py-3 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Workspace Scope</span>
            {!isAdminArea ? (
              <button
                type="button"
                onClick={() => {
                  navigate('/admin');
                  setMobileOpen(false);
                }}
                className="text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
              >
                Platform View
              </button>
            ) : null}
          </div>
          <select
            aria-label="Inspect organization workspace"
            value={isOrgArea && activeOrganization ? activeOrganization.id : ''}
            onChange={(e) => {
              const val = e.target.value;
              if (!val) {
                navigate('/admin');
              } else {
                switchActiveOrganization(val);
                navigate('/org');
              }
              setMobileOpen(false);
            }}
            className="w-full rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <option value="">Platform Owner Console</option>
            {state.organizations.map((org) => (
              <option key={org.id} value={org.id}>
                Inspect: {org.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {currentUser.role !== 'super_admin' && activeOrganization && (
        <div className="border-b border-slate-800 px-4 py-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-md text-xs font-bold text-white shrink-0"
              style={{ backgroundColor: activeOrganization.accentColor }}
            >
              {activeOrganization.logoInitials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {activeOrganization.name}
              </p>
              <p className="truncate text-xs text-slate-400">
                {activeOrganization.planId.charAt(0).toUpperCase() +
                  activeOrganization.planId.slice(1)}{' '}
                · {activeOrganization.region}
              </p>
            </div>
          </div>
        </div>
      )}

      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isNotifications = item.label === 'Notifications';
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white',
                )
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              {isNotifications && unreadCount > 0 && (
                <span className="ml-2 font-mono text-[11px] tabular-nums text-blue-200">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <Avatar name={currentUser.name} src={currentUser.avatarUrl} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">{currentUser.name}</p>
            <p className="truncate text-[11px] text-slate-400">{roleLabel}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
          <button
            type="button"
            onClick={resetDemoData}
            title="Restore initial demo seed data"
            aria-label="Reset demo data"
            className="rounded-md border border-slate-700 bg-slate-800/80 p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {breadcrumbRoot}
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700">/</span>
              <h1 className="font-display text-base font-semibold tracking-tight truncate text-slate-900 dark:text-slate-100">
                {sectionTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to={notificationTarget}
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-blue-600 px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {state.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
