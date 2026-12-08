import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useApp } from '@/src/context/AppContext';
import { getHomeRouteForRole } from '@/src/lib/domain';

export function PublicNavbar() {
  const { currentUser } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const ctaTarget = currentUser ? getHomeRouteForRole(currentUser.role) : '/register';
  const ctaLabel = currentUser ? 'Open Workspace' : 'Get Started';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
        >
          NEXORA
        </Link>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
        >
          <Link
            to="/features"
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Features
          </Link>
          <Link
            to="/pricing"
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Pricing
          </Link>
          <a
            href="/#how-it-works"
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            How It Works
          </a>
          <Link
            to="/login"
            className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            Sign In
          </Link>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={ctaTarget}
            className="hidden sm:inline-flex h-9 items-center justify-center rounded-md bg-blue-600 px-4 text-xs font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            {ctaLabel}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 text-slate-700 md:hidden dark:border-slate-800 dark:text-slate-200"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
          <div className="flex flex-col space-y-3 text-sm font-medium">
            <Link
              to="/features"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-slate-700 dark:text-slate-200"
            >
              Features
            </Link>
            <Link
              to="/pricing"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-slate-700 dark:text-slate-200"
            >
              Pricing
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-slate-700 dark:text-slate-200"
            >
              How It Works
            </a>
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="py-1.5 text-slate-700 dark:text-slate-200"
            >
              Sign In
            </Link>
            <Link
              to={ctaTarget}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex h-10 items-center justify-center rounded-md bg-blue-600 px-4 text-sm font-medium text-white"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  const { state, toggleTheme } = useApp();
  return (
    <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="font-display text-base font-bold text-slate-900 dark:text-white">
              NEXORA
            </p>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Business Management Cloud for multi-tenant teams, project delivery, and recurring revenue operations.
            </p>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Platform</p>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/features" className="hover:text-slate-900 dark:hover:text-white">
                  Features
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-slate-900 dark:hover:text-white">
                  Pricing
                </Link>
              </li>
              <li>
                <a href="/#faq" className="hover:text-slate-900 dark:hover:text-white">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-2 text-sm">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Access</p>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/login" className="hover:text-slate-900 dark:hover:text-white">
                  Demo Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-slate-900 dark:hover:text-white">
                  Create Organization
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-slate-900 dark:hover:text-white">
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
          <div className="space-y-3 text-sm">
            <p className="font-semibold text-slate-900 dark:text-slate-100">Appearance</p>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-md border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900 cursor-pointer"
            >
              {state.theme === 'dark' ? (
                <>
                  <Sun className="h-3.5 w-3.5" /> Switch to Light Mode
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5" /> Switch to Dark Mode
                </>
              )}
            </button>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Portfolio demo · Billing and authentication are simulated locally.
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span>NEXORA Business Management Cloud · Interactive SaaS Portfolio Demo</span>
          <span>support@nexora.demo</span>
        </div>
      </div>
    </footer>
  );
}
