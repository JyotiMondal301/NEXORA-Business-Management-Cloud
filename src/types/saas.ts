export type UserRole = 'super_admin' | 'org_admin' | 'user';

export type SubscriptionPlanId = 'starter' | 'professional' | 'enterprise';

export type OrganizationStatus = 'active' | 'suspended' | 'trial';

export type UserStatus = 'active' | 'inactive';

export type ProjectStatus = 'planning' | 'active' | 'at_risk' | 'completed' | 'archived';

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type InvoiceStatus = 'paid' | 'pending' | 'failed';

export type NotificationType =
  | 'user_joined'
  | 'project_updated'
  | 'task_assigned'
  | 'subscription_renewed'
  | 'payment_received'
  | 'organization_created';

export type ActivityCategory = 'organization' | 'user' | 'project' | 'billing' | 'security';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  name: string;
  tagline: string;
  priceMonthly: number;
  maxMembers: number | null; // null = unlimited
  maxProjects: number | null; // null = unlimited
  analyticsLevel: 'Basic' | 'Advanced' | 'Enterprise';
  supportTier: string;
  features: string[];
}

export interface Organization {
  id: string;
  name: string;
  industry: string;
  logoInitials: string;
  accentColor: string;
  ownerName: string;
  ownerEmail: string;
  billingEmail: string;
  planId: SubscriptionPlanId;
  registrationDate: string;
  status: OrganizationStatus;
  region: string;
  allowUserProjectCreation: boolean;
  enforceTwoFactor: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  organizationId: string | null; // null only for platform super_admin
  title: string;
  avatarUrl?: string;
  status: UserStatus;
  joinedAt: string;
  lastActiveAt: string;
  notifyOnTaskAssigned: boolean;
  notifyOnProjectUpdate: boolean;
  notifyOnBilling: boolean;
}

export interface Project {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  startDate: string;
  dueDate: string;
  status: ProjectStatus;
  assignedMemberIds: string[];
  progress: number;
}

export interface Task {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  description: string;
  priority: TaskPriority;
  assigneeId: string;
  dueDate: string;
  status: TaskStatus;
  createdAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  organizationId: string;
  organizationName: string;
  planId: SubscriptionPlanId;
  amount: number;
  date: string;
  status: InvoiceStatus;
  methodLabel: string;
  isSimulated: true;
}

export interface AppNotification {
  id: string;
  organizationId: string; // 'platform' or specific org id
  targetUserId?: string;
  type: NotificationType;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface ActivityLog {
  id: string;
  organizationId: string; // 'platform' or specific org id
  actorName: string;
  actorEmail: string;
  action: string;
  target: string;
  timestamp: string;
  category: ActivityCategory;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  defaultTrialDays: number;
  allowSelfRegistration: boolean;
  maintenanceMode: boolean;
  enforceStrongPasswords: boolean;
  auditRetentionDays: number;
}

export interface MonthlyMetricPoint {
  month: string;
  revenue: number;
  users: number;
  organizations: number;
}

export interface AppState {
  currentUserId: string | null;
  activeOrganizationId: string | null; // used for tenant scoping
  theme: 'light' | 'dark';
  plans: SubscriptionPlan[];
  organizations: Organization[];
  users: User[];
  projects: Project[];
  tasks: Task[];
  invoices: Invoice[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  platformSettings: PlatformSettings;
  monthlyHistory: MonthlyMetricPoint[];
}
