import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AppProvider, useApp } from '@/src/context/AppContext';
import { canAccessPath, getHomeRouteForRole } from '@/src/lib/domain';
import type { UserRole } from '@/src/types/saas';

import { LandingPage } from '@/src/pages/public/LandingPage';
import { FeaturesPage } from '@/src/pages/public/FeaturesPage';
import { PricingPage } from '@/src/pages/public/PricingPage';
import {
  ForgotPasswordPage,
  LoginPage,
  RegisterPage,
} from '@/src/pages/public/AuthPages';

import {
  AdminAnalyticsPage,
  AdminOverviewPage,
} from '@/src/pages/admin/AdminOverviewAndAnalytics';
import { AdminOrganizationsPage } from '@/src/pages/admin/AdminOrganizationsPage';
import {
  AdminActivityPage,
  AdminPaymentsPage,
  AdminPlansPage,
  AdminUsersPage,
} from '@/src/pages/admin/AdminUsersPlansLogs';

import {
  OrgAnalyticsPage,
  OrgOverviewPage,
} from '@/src/pages/org/OrgOverviewAndAnalytics';
import { OrgProjectsPage } from '@/src/pages/org/OrgProjectsPage';
import { OrgTasksPage } from '@/src/pages/org/OrgTasksPage';
import { OrgBillingPage, OrgTeamPage } from '@/src/pages/org/OrgTeamAndBilling';

import {
  UserProjectsPage,
  UserTasksPage,
  UserTeamPage,
} from '@/src/pages/user/UserWorkspacePages';

import { NotificationsView } from '@/src/pages/shared/NotificationsView';
import { SettingsView } from '@/src/pages/shared/SettingsView';

function ProtectedRoute({
  allowedRoles,
  pathPrefix,
  children,
}: {
  allowedRoles: UserRole[];
  pathPrefix: string;
  children: React.ReactNode;
}) {
  const { currentUser } = useApp();
  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }
  if (!allowedRoles.includes(currentUser.role) || !canAccessPath(currentUser.role, pathPrefix)) {
    return <Navigate to={getHomeRouteForRole(currentUser.role)} replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { state } = useApp();

  return (
    <>
      <Toaster
        position="bottom-right"
        theme={state.theme}
        visibleToasts={1}
        richColors
        closeButton
      />
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/features" element={<FeaturesPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* Super Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['super_admin']} pathPrefix="/admin">
              <AdminOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/organizations"
          element={
            <ProtectedRoute allowedRoles={['super_admin']} pathPrefix="/admin/organizations">
              <AdminOrganizationsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={['super_admin']} pathPrefix="/admin/users">
              <AdminUsersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/plans"
          element={
            <ProtectedRoute allowedRoles={['super_admin']} pathPrefix="/admin/plans">
              <AdminPlansPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/payments"
          element={
            <ProtectedRoute allowedRoles={['super_admin']} pathPrefix="/admin/payments">
              <AdminPaymentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <ProtectedRoute allowedRoles={['super_admin']} pathPrefix="/admin/analytics">
              <AdminAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/activity"
          element={
            <ProtectedRoute allowedRoles={['super_admin']} pathPrefix="/admin/activity">
              <AdminActivityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute allowedRoles={['super_admin']} pathPrefix="/admin/settings">
              <SettingsView mode="super_admin" />
            </ProtectedRoute>
          }
        />

        {/* Organization Admin Routes */}
        <Route
          path="/org"
          element={
            <ProtectedRoute allowedRoles={['org_admin', 'super_admin']} pathPrefix="/org">
              <OrgOverviewPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/org/projects"
          element={
            <ProtectedRoute allowedRoles={['org_admin', 'super_admin']} pathPrefix="/org/projects">
              <OrgProjectsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/org/tasks"
          element={
            <ProtectedRoute allowedRoles={['org_admin', 'super_admin']} pathPrefix="/org/tasks">
              <OrgTasksPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/org/team"
          element={
            <ProtectedRoute allowedRoles={['org_admin', 'super_admin']} pathPrefix="/org/team">
              <OrgTeamPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/org/analytics"
          element={
            <ProtectedRoute allowedRoles={['org_admin', 'super_admin']} pathPrefix="/org/analytics">
              <OrgAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/org/notifications"
          element={
            <ProtectedRoute allowedRoles={['org_admin', 'super_admin']} pathPrefix="/org/notifications">
              <NotificationsView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/org/billing"
          element={
            <ProtectedRoute allowedRoles={['org_admin', 'super_admin']} pathPrefix="/org/billing">
              <OrgBillingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/org/settings"
          element={
            <ProtectedRoute allowedRoles={['org_admin', 'super_admin']} pathPrefix="/org/settings">
              <SettingsView mode="org_admin" />
            </ProtectedRoute>
          }
        />

        {/* Normal User Routes */}
        <Route
          path="/app"
          element={
            <ProtectedRoute allowedRoles={['user', 'org_admin', 'super_admin']} pathPrefix="/app">
              <UserTasksPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/projects"
          element={
            <ProtectedRoute allowedRoles={['user', 'org_admin', 'super_admin']} pathPrefix="/app/projects">
              <UserProjectsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/team"
          element={
            <ProtectedRoute allowedRoles={['user', 'org_admin', 'super_admin']} pathPrefix="/app/team">
              <UserTeamPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/notifications"
          element={
            <ProtectedRoute allowedRoles={['user', 'org_admin', 'super_admin']} pathPrefix="/app/notifications">
              <NotificationsView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/app/profile"
          element={
            <ProtectedRoute allowedRoles={['user', 'org_admin', 'super_admin']} pathPrefix="/app/profile">
              <SettingsView mode="user" />
            </ProtectedRoute>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
