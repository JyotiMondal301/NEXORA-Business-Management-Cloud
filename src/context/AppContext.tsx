import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { INITIAL_APP_STATE } from '../lib/seedData';
import {
  calculateProjectProgress,
  checkPlanMemberLimit,
  checkPlanProjectLimit,
  resolveTenantId,
} from '../lib/domain';
import type {
  ActivityCategory,
  AppState,
  Organization,
  OrganizationStatus,
  PlatformSettings,
  Project,
  SubscriptionPlan,
  SubscriptionPlanId,
  Task,
  TaskStatus,
  User,
  UserRole,
} from '../types/saas';

const STORAGE_KEY = 'nexora_saas_state_v1';

interface RegisterOrgPayload {
  organizationName: string;
  industry: string;
  ownerName: string;
  email: string;
  password: string;
  planId: SubscriptionPlanId;
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AppContextValue {
  state: AppState;
  currentUser: User | null;
  activeOrganization: Organization | null;
  effectiveTenantId: string | null;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  login: (email: string, password: string) => ActionResult & { user?: User };
  loginAsDemo: (email: string) => User | null;
  registerOrganization: (payload: RegisterOrgPayload) => ActionResult & { user?: User };
  logout: () => void;
  switchActiveOrganization: (orgId: string | null) => void;
  resetDemoData: () => void;

  // Organization operations
  createOrganization: (
    data: Pick<Organization, 'name' | 'industry' | 'ownerName' | 'ownerEmail' | 'planId' | 'region'> & {
      status?: OrganizationStatus;
    },
  ) => ActionResult;
  updateOrganization: (orgId: string, patch: Partial<Organization>) => ActionResult;
  toggleOrganizationStatus: (orgId: string) => void;
  deleteOrganization: (orgId: string) => void;

  // User operations
  createUser: (data: {
    name: string;
    email: string;
    title: string;
    role: UserRole;
    organizationId: string | null;
    password?: string;
  }) => ActionResult;
  updateUser: (userId: string, patch: Partial<User>) => ActionResult;
  toggleUserStatus: (userId: string) => void;
  deleteUser: (userId: string) => void;

  // Project operations
  createProject: (data: {
    name: string;
    description: string;
    startDate: string;
    dueDate: string;
    status: Project['status'];
    assignedMemberIds: string[];
    organizationId?: string;
  }) => ActionResult;
  updateProject: (projectId: string, patch: Partial<Project>) => ActionResult;
  deleteProject: (projectId: string) => void;

  // Task operations
  createTask: (data: {
    projectId: string;
    title: string;
    description: string;
    priority: Task['priority'];
    assigneeId: string;
    dueDate: string;
    status: TaskStatus;
  }) => ActionResult;
  updateTask: (taskId: string, patch: Partial<Task>) => ActionResult;
  moveTaskStatus: (taskId: string, status: TaskStatus) => void;
  deleteTask: (taskId: string) => void;

  // Billing & Plans
  changeOrganizationPlan: (orgId: string, planId: SubscriptionPlanId) => ActionResult;
  updatePlanCatalog: (planId: SubscriptionPlanId, patch: Partial<SubscriptionPlan>) => void;

  // Notifications & Settings
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  updatePlatformSettings: (patch: Partial<PlatformSettings>) => void;
  updateCurrentProfile: (patch: Partial<User>) => void;
  changeCurrentPassword: (currentPassword: string, newPassword: string) => ActionResult;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_APP_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.users) || !Array.isArray(parsed.organizations)) {
      return INITIAL_APP_STATE;
    }
    return parsed;
  } catch {
    return INITIAL_APP_STATE;
  }
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

function createId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota issues in restricted environments
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const effectiveTenantId = useMemo(
    () => resolveTenantId(currentUser, state.activeOrganizationId),
    [currentUser, state.activeOrganizationId],
  );

  const activeOrganization = useMemo(
    () => state.organizations.find((o) => o.id === effectiveTenantId) ?? null,
    [state.organizations, effectiveTenantId],
  );

  const appendActivity = (
    prev: AppState,
    organizationId: string,
    action: string,
    target: string,
    category: ActivityCategory,
    actorOverride?: { name: string; email: string },
  ) => {
    const actor = actorOverride ??
      prev.users.find((u) => u.id === prev.currentUserId) ?? {
        name: 'System',
        email: 'system@nexora.demo',
      };
    return [
      {
        id: createId('act'),
        organizationId,
        actorName: actor.name,
        actorEmail: actor.email,
        action,
        target,
        timestamp: new Date().toISOString(),
        category,
      },
      ...prev.activityLogs,
    ];
  };

  const toggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const setTheme = (theme: 'light' | 'dark') => {
    setState((prev) => ({ ...prev, theme }));
  };

  const login = (email: string, password: string): ActionResult & { user?: User } => {
    const normalized = email.trim().toLowerCase();
    const found = state.users.find((u) => u.email.toLowerCase() === normalized);
    if (!found || found.password !== password) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    if (found.status === 'inactive') {
      return { ok: false, error: 'This user account has been deactivated.' };
    }
    if (found.organizationId) {
      const org = state.organizations.find((o) => o.id === found.organizationId);
      if (org && org.status === 'suspended') {
        return {
          ok: false,
          error: `${org.name} is currently suspended. Contact platform support.`,
        };
      }
    }
    setState((prev) => ({
      ...prev,
      currentUserId: found.id,
      activeOrganizationId: found.organizationId ?? prev.organizations[0]?.id ?? null,
    }));
    toast.success(`Signed in as ${found.name}`);
    return { ok: true, user: found };
  };

  const loginAsDemo = (email: string): User | null => {
    const found = state.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!found) return null;
    setState((prev) => ({
      ...prev,
      currentUserId: found.id,
      activeOrganizationId: found.organizationId ?? prev.organizations[0]?.id ?? null,
    }));
    toast.success(`Signed in as ${found.name}`);
    return found;
  };

  const registerOrganization = (
    payload: RegisterOrgPayload,
  ): ActionResult & { user?: User } => {
    if (!state.platformSettings.allowSelfRegistration) {
      return { ok: false, error: 'Self-service registration is currently disabled.' };
    }
    const emailLower = payload.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === emailLower)) {
      return { ok: false, error: 'An account with that email already exists.' };
    }
    const orgId = createId('org');
    const userId = createId('usr');
    const today = new Date().toISOString().slice(0, 10);
    const plan = state.plans.find((p) => p.id === payload.planId) ?? state.plans[0];

    const newOrg: Organization = {
      id: orgId,
      name: payload.organizationName.trim(),
      industry: payload.industry.trim() || 'Technology',
      logoInitials: makeInitials(payload.organizationName),
      accentColor: '#2563EB',
      ownerName: payload.ownerName.trim(),
      ownerEmail: emailLower,
      billingEmail: emailLower,
      planId: plan.id,
      registrationDate: today,
      status: 'trial',
      region: 'US-East',
      allowUserProjectCreation: false,
      enforceTwoFactor: false,
    };

    const newUser: User = {
      id: userId,
      name: payload.ownerName.trim(),
      email: emailLower,
      password: payload.password,
      role: 'org_admin',
      organizationId: orgId,
      title: 'Organization Administrator',
      status: 'active',
      joinedAt: today,
      lastActiveAt: new Date().toISOString(),
      notifyOnTaskAssigned: true,
      notifyOnProjectUpdate: true,
      notifyOnBilling: true,
    };

    setState((prev) => ({
      ...prev,
      currentUserId: userId,
      activeOrganizationId: orgId,
      organizations: [newOrg, ...prev.organizations],
      users: [newUser, ...prev.users],
      notifications: [
        {
          id: createId('ntf'),
          organizationId: 'platform',
          type: 'organization_created',
          title: 'New tenant provisioned',
          message: `${newOrg.name} registered on the ${plan.name} plan.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev.notifications,
      ],
      activityLogs: appendActivity(
        prev,
        orgId,
        'Registered organization',
        `${newOrg.name} (${plan.name})`,
        'organization',
        { name: newUser.name, email: newUser.email },
      ),
    }));

    toast.success(`Workspace created for ${newOrg.name}`);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      currentUserId: null,
      activeOrganizationId: null,
    }));
    toast.message('Signed out of NEXORA');
  };

  const switchActiveOrganization = (orgId: string | null) => {
    if (currentUser?.role !== 'super_admin') return;
    setState((prev) => ({
      ...prev,
      activeOrganizationId: orgId,
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_APP_STATE);
    toast.success('Demo workspace restored to initial seed data');
  };

  const createOrganization: AppContextValue['createOrganization'] = (data) => {
    if (!data.name.trim() || !data.ownerName.trim() || !data.ownerEmail.trim()) {
      return { ok: false, error: 'Organization name, owner name, and owner email are required.' };
    }
    const orgId = createId('org');
    const today = new Date().toISOString().slice(0, 10);
    const newOrg: Organization = {
      id: orgId,
      name: data.name.trim(),
      industry: data.industry.trim() || 'Operations',
      logoInitials: makeInitials(data.name),
      accentColor: '#2563EB',
      ownerName: data.ownerName.trim(),
      ownerEmail: data.ownerEmail.trim().toLowerCase(),
      billingEmail: data.ownerEmail.trim().toLowerCase(),
      planId: data.planId,
      registrationDate: today,
      status: data.status ?? 'active',
      region: data.region || 'US-East',
      allowUserProjectCreation: false,
      enforceTwoFactor: false,
    };

    const ownerUser: User = {
      id: createId('usr'),
      name: data.ownerName.trim(),
      email: data.ownerEmail.trim().toLowerCase(),
      password: 'Demo123!',
      role: 'org_admin',
      organizationId: orgId,
      title: 'Organization Admin',
      status: 'active',
      joinedAt: today,
      lastActiveAt: new Date().toISOString(),
      notifyOnTaskAssigned: true,
      notifyOnProjectUpdate: true,
      notifyOnBilling: true,
    };

    setState((prev) => ({
      ...prev,
      organizations: [newOrg, ...prev.organizations],
      users: prev.users.some((u) => u.email.toLowerCase() === ownerUser.email)
        ? prev.users
        : [ownerUser, ...prev.users],
      notifications: [
        {
          id: createId('ntf'),
          organizationId: 'platform',
          type: 'organization_created',
          title: 'Organization created',
          message: `${newOrg.name} was provisioned on ${data.planId} tier.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev.notifications,
      ],
      activityLogs: appendActivity(
        prev,
        'platform',
        'Created organization',
        newOrg.name,
        'organization',
      ),
    }));

    toast.success(`${newOrg.name} created`);
    return { ok: true };
  };

  const updateOrganization: AppContextValue['updateOrganization'] = (orgId, patch) => {
    setState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((org) =>
        org.id === orgId
          ? {
              ...org,
              ...patch,
              logoInitials: patch.name ? makeInitials(patch.name) : org.logoInitials,
            }
          : org,
      ),
      activityLogs: appendActivity(
        prev,
        orgId,
        'Updated organization settings',
        patch.name ?? orgId,
        'organization',
      ),
    }));
    toast.success('Organization updated');
    return { ok: true };
  };

  const toggleOrganizationStatus = (orgId: string) => {
    const target = state.organizations.find((o) => o.id === orgId);
    if (!target) return;
    const nextStatus: OrganizationStatus =
      target.status === 'suspended' ? 'active' : 'suspended';
    setState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((org) =>
        org.id === orgId ? { ...org, status: nextStatus } : org,
      ),
      activityLogs: appendActivity(
        prev,
        'platform',
        nextStatus === 'suspended' ? 'Suspended organization' : 'Activated organization',
        target.name,
        'organization',
      ),
    }));
    toast.success(`${target.name} is now ${nextStatus}`);
  };

  const deleteOrganization = (orgId: string) => {
    const target = state.organizations.find((o) => o.id === orgId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      organizations: prev.organizations.filter((o) => o.id !== orgId),
      users: prev.users.filter((u) => u.organizationId !== orgId),
      projects: prev.projects.filter((p) => p.organizationId !== orgId),
      tasks: prev.tasks.filter((t) => t.organizationId !== orgId),
      activityLogs: appendActivity(
        prev,
        'platform',
        'Deleted organization',
        target.name,
        'organization',
      ),
    }));
    toast.success(`${target.name} removed`);
  };

  const createUser: AppContextValue['createUser'] = (data) => {
    const emailLower = data.email.trim().toLowerCase();
    if (!data.name.trim() || !emailLower) {
      return { ok: false, error: 'Name and email are required.' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === emailLower)) {
      return { ok: false, error: 'A user with this email already exists.' };
    }

    const targetOrgId =
      currentUser?.role === 'super_admin' ? data.organizationId : currentUser?.organizationId ?? null;

    if (targetOrgId) {
      const org = state.organizations.find((o) => o.id === targetOrgId);
      const plan = state.plans.find((p) => p.id === org?.planId);
      if (org && plan) {
        const count = state.users.filter((u) => u.organizationId === targetOrgId).length;
        const check = checkPlanMemberLimit(plan, count);
        if (!check.allowed) {
          return { ok: false, error: check.reason };
        }
      }
    }

    const newUser: User = {
      id: createId('usr'),
      name: data.name.trim(),
      email: emailLower,
      password: data.password?.trim() || 'Demo123!',
      role: data.role,
      organizationId: data.role === 'super_admin' ? null : targetOrgId,
      title: data.title.trim() || 'Team Member',
      status: 'active',
      joinedAt: new Date().toISOString().slice(0, 10),
      lastActiveAt: new Date().toISOString(),
      notifyOnTaskAssigned: true,
      notifyOnProjectUpdate: true,
      notifyOnBilling: data.role !== 'user',
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      notifications: targetOrgId
        ? [
            {
              id: createId('ntf'),
              organizationId: targetOrgId,
              type: 'user_joined',
              title: 'New team member joined',
              message: `${newUser.name} (${newUser.title}) was added to the workspace.`,
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...prev.notifications,
          ]
        : prev.notifications,
      activityLogs: appendActivity(
        prev,
        targetOrgId ?? 'platform',
        'Added user',
        `${newUser.name} (${newUser.role})`,
        'user',
      ),
    }));

    toast.success(`${newUser.name} added`);
    return { ok: true };
  };

  const updateUser: AppContextValue['updateUser'] = (userId, patch) => {
    const existing = state.users.find((u) => u.id === userId);
    if (!existing) return { ok: false, error: 'User not found.' };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
      activityLogs: appendActivity(
        prev,
        existing.organizationId ?? 'platform',
        'Updated user profile',
        patch.name ?? existing.name,
        'user',
      ),
    }));
    toast.success('User updated');
    return { ok: true };
  };

  const toggleUserStatus = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    if (target.id === currentUser?.id) {
      toast.error('You cannot deactivate your own active session');
      return;
    }
    const nextStatus = target.status === 'active' ? 'inactive' : 'active';
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u)),
      activityLogs: appendActivity(
        prev,
        target.organizationId ?? 'platform',
        nextStatus === 'active' ? 'Activated user' : 'Deactivated user',
        target.name,
        'user',
      ),
    }));
    toast.success(`${target.name} marked ${nextStatus}`);
  };

  const deleteUser = (userId: string) => {
    const target = state.users.find((u) => u.id === userId);
    if (!target) return;
    if (target.id === currentUser?.id) {
      toast.error('You cannot delete your currently signed-in account');
      return;
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.filter((u) => u.id !== userId),
      activityLogs: appendActivity(
        prev,
        target.organizationId ?? 'platform',
        'Removed user',
        target.name,
        'user',
      ),
    }));
    toast.success(`${target.name} removed`);
  };

  const createProject: AppContextValue['createProject'] = (data) => {
    const orgId =
      currentUser?.role === 'super_admin'
        ? data.organizationId ?? effectiveTenantId
        : currentUser?.organizationId ?? null;
    if (!orgId) return { ok: false, error: 'No organization selected.' };
    if (!data.name.trim()) return { ok: false, error: 'Project name is required.' };

    const org = state.organizations.find((o) => o.id === orgId);
    const plan = state.plans.find((p) => p.id === org?.planId);
    if (org && plan) {
      const activeCount = state.projects.filter(
        (p) => p.organizationId === orgId && p.status !== 'archived',
      ).length;
      const limitCheck = checkPlanProjectLimit(plan, activeCount);
      if (!limitCheck.allowed) {
        return { ok: false, error: limitCheck.reason };
      }
    }

    const newProject: Project = {
      id: createId('prj'),
      organizationId: orgId,
      name: data.name.trim(),
      description: data.description.trim(),
      startDate: data.startDate,
      dueDate: data.dueDate,
      status: data.status,
      assignedMemberIds: data.assignedMemberIds,
      progress: 0,
    };

    setState((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
      notifications: [
        {
          id: createId('ntf'),
          organizationId: orgId,
          type: 'project_updated',
          title: 'New project launched',
          message: `Project "${newProject.name}" was created with ${newProject.assignedMemberIds.length} assignees.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev.notifications,
      ],
      activityLogs: appendActivity(prev, orgId, 'Created project', newProject.name, 'project'),
    }));

    toast.success(`Project "${newProject.name}" created`);
    return { ok: true };
  };

  const updateProject: AppContextValue['updateProject'] = (projectId, patch) => {
    const target = state.projects.find((p) => p.id === projectId);
    if (!target) return { ok: false, error: 'Project not found.' };
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projectId ? { ...p, ...patch } : p)),
      activityLogs: appendActivity(
        prev,
        target.organizationId,
        'Updated project',
        patch.name ?? target.name,
        'project',
      ),
    }));
    toast.success('Project updated');
    return { ok: true };
  };

  const deleteProject = (projectId: string) => {
    const target = state.projects.find((p) => p.id === projectId);
    if (!target) return;
    setState((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
      tasks: prev.tasks.filter((t) => t.projectId !== projectId),
      activityLogs: appendActivity(
        prev,
        target.organizationId,
        'Deleted project',
        target.name,
        'project',
      ),
    }));
    toast.success(`Project "${target.name}" deleted`);
  };

  const syncProjectProgress = (tasks: Task[], projects: Project[], projectId: string): Project[] => {
    const progress = calculateProjectProgress(tasks, projectId);
    return projects.map((p) => (p.id === projectId ? { ...p, progress } : p));
  };

  const createTask: AppContextValue['createTask'] = (data) => {
    const project = state.projects.find((p) => p.id === data.projectId);
    if (!project) return { ok: false, error: 'Selected project was not found.' };
    if (!data.title.trim()) return { ok: false, error: 'Task title is required.' };

    const newTask: Task = {
      id: createId('tsk'),
      organizationId: project.organizationId,
      projectId: project.id,
      title: data.title.trim(),
      description: data.description.trim(),
      priority: data.priority,
      assigneeId: data.assigneeId,
      dueDate: data.dueDate,
      status: data.status,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => {
      const nextTasks = [newTask, ...prev.tasks];
      return {
        ...prev,
        tasks: nextTasks,
        projects: syncProjectProgress(nextTasks, prev.projects, project.id),
        notifications: [
          {
            id: createId('ntf'),
            organizationId: project.organizationId,
            targetUserId: data.assigneeId,
            type: 'task_assigned',
            title: 'Task assigned',
            message: `"${newTask.title}" was assigned in ${project.name}.`,
            createdAt: new Date().toISOString(),
            read: false,
          },
          ...prev.notifications,
        ],
        activityLogs: appendActivity(
          prev,
          project.organizationId,
          'Created task',
          newTask.title,
          'project',
        ),
      };
    });

    toast.success(`Task "${newTask.title}" created`);
    return { ok: true };
  };

  const updateTask: AppContextValue['updateTask'] = (taskId, patch) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target) return { ok: false, error: 'Task not found.' };
    setState((prev) => {
      const nextTasks = prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t));
      return {
        ...prev,
        tasks: nextTasks,
        projects: syncProjectProgress(nextTasks, prev.projects, target.projectId),
        activityLogs: appendActivity(
          prev,
          target.organizationId,
          'Updated task',
          patch.title ?? target.title,
          'project',
        ),
      };
    });
    toast.success('Task updated');
    return { ok: true };
  };

  const moveTaskStatus = (taskId: string, status: TaskStatus) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target || target.status === status) return;
    setState((prev) => {
      const nextTasks = prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t));
      return {
        ...prev,
        tasks: nextTasks,
        projects: syncProjectProgress(nextTasks, prev.projects, target.projectId),
        activityLogs: appendActivity(
          prev,
          target.organizationId,
          `Moved task to ${status.replace('_', ' ')}`,
          target.title,
          'project',
        ),
      };
    });
    toast.success(`Task moved to ${status.replace('_', ' ')}`);
  };

  const deleteTask = (taskId: string) => {
    const target = state.tasks.find((t) => t.id === taskId);
    if (!target) return;
    setState((prev) => {
      const nextTasks = prev.tasks.filter((t) => t.id !== taskId);
      return {
        ...prev,
        tasks: nextTasks,
        projects: syncProjectProgress(nextTasks, prev.projects, target.projectId),
        activityLogs: appendActivity(
          prev,
          target.organizationId,
          'Deleted task',
          target.title,
          'project',
        ),
      };
    });
    toast.success('Task deleted');
  };

  const changeOrganizationPlan: AppContextValue['changeOrganizationPlan'] = (orgId, planId) => {
    const org = state.organizations.find((o) => o.id === orgId);
    const plan = state.plans.find((p) => p.id === planId);
    if (!org || !plan) return { ok: false, error: 'Organization or plan not found.' };

    const invoiceNumber = `INV-2026-${Math.floor(1100 + Math.random() * 8899)}`;
    const today = new Date().toISOString().slice(0, 10);

    setState((prev) => ({
      ...prev,
      organizations: prev.organizations.map((o) =>
        o.id === orgId ? { ...o, planId, status: 'active' } : o,
      ),
      invoices: [
        {
          id: createId('inv'),
          invoiceNumber,
          organizationId: org.id,
          organizationName: org.name,
          planId: plan.id,
          amount: plan.priceMonthly,
          date: today,
          status: 'paid',
          methodLabel: 'Simulated Visa · 4242',
          isSimulated: true,
        },
        ...prev.invoices,
      ],
      notifications: [
        {
          id: createId('ntf'),
          organizationId: org.id,
          type: 'subscription_renewed',
          title: 'Plan updated (Simulated)',
          message: `${org.name} switched to ${plan.name} ($${plan.priceMonthly}/mo). Simulated invoice ${invoiceNumber} recorded.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev.notifications,
      ],
      activityLogs: appendActivity(
        prev,
        org.id,
        'Changed subscription plan (Simulated)',
        `${org.name} -> ${plan.name} ($${plan.priceMonthly}/mo)`,
        'billing',
      ),
    }));

    toast.success(`Switched to ${plan.name} plan (simulated billing updated)`);
    return { ok: true };
  };

  const updatePlanCatalog: AppContextValue['updatePlanCatalog'] = (planId, patch) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === planId ? { ...p, ...patch } : p)),
      activityLogs: appendActivity(
        prev,
        'platform',
        'Updated subscription plan tier',
        planId,
        'billing',
      ),
    }));
    toast.success('Subscription plan configuration saved');
  };

  const markNotificationRead = (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === notificationId ? { ...n, read: true } : n,
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => {
        if (currentUser?.role === 'super_admin') return { ...n, read: true };
        if (n.organizationId === currentUser?.organizationId) return { ...n, read: true };
        return n;
      }),
    }));
    toast.success('All notifications marked as read');
  };

  const updatePlatformSettings = (patch: Partial<PlatformSettings>) => {
    setState((prev) => ({
      ...prev,
      platformSettings: { ...prev.platformSettings, ...patch },
      activityLogs: appendActivity(
        prev,
        'platform',
        'Updated global platform settings',
        Object.keys(patch).join(', '),
        'security',
      ),
    }));
    toast.success('Platform settings saved');
  };

  const updateCurrentProfile = (patch: Partial<User>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u)),
    }));
    toast.success('Profile preferences updated');
  };

  const changeCurrentPassword: AppContextValue['changeCurrentPassword'] = (
    currentPassword,
    newPassword,
  ) => {
    if (!currentUser) return { ok: false, error: 'Not signed in.' };
    if (currentUser.password !== currentPassword) {
      return { ok: false, error: 'Current password is incorrect.' };
    }
    if (newPassword.length < 6) {
      return { ok: false, error: 'New password must be at least 6 characters.' };
    }
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id ? { ...u, password: newPassword } : u,
      ),
      activityLogs: appendActivity(
        prev,
        currentUser.organizationId ?? 'platform',
        'Changed password',
        currentUser.email,
        'security',
      ),
    }));
    toast.success('Password updated');
    return { ok: true };
  };

  return (
    <AppContext.Provider
      value={{
        state,
        currentUser,
        activeOrganization,
        effectiveTenantId,
        toggleTheme,
        setTheme,
        login,
        loginAsDemo,
        registerOrganization,
        logout,
        switchActiveOrganization,
        resetDemoData,
        createOrganization,
        updateOrganization,
        toggleOrganizationStatus,
        deleteOrganization,
        createUser,
        updateUser,
        toggleUserStatus,
        deleteUser,
        createProject,
        updateProject,
        deleteProject,
        createTask,
        updateTask,
        moveTaskStatus,
        deleteTask,
        changeOrganizationPlan,
        updatePlanCatalog,
        markNotificationRead,
        markAllNotificationsRead,
        updatePlatformSettings,
        updateCurrentProfile,
        changeCurrentPassword,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
