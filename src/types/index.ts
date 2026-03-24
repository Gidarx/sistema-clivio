export type ClientStatus = 'active' | 'onboarding' | 'paused' | 'archived';
export type ContentType = 'post' | 'carousel' | 'reels' | 'story' | 'video' | 'campaign' | 'single';
export type SocialChannel = 'instagram' | 'facebook' | 'tiktok' | 'linkedin' | 'youtube' | 'x' | 'other';
export type ContentStatus = 'idea' | 'planned' | 'production' | 'ready' | 'published' | 'late' | 'archived';
export type CampaignStatus = 'planning' | 'active' | 'paused' | 'completed' | 'archived';
export type ProjectStatus = 'planning' | 'pre_production' | 'production' | 'post_production' | 'delivered' | 'archived';
export type ProjectStageStatus = 'pending' | 'in_progress' | 'completed' | 'late' | 'paused';
export type DeliverableStatus = 'pending' | 'in_review' | 'approved' | 'delivered' | 'rejected';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'late' | 'canceled';
export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';
export type ResourceKind = 'file' | 'link';
export type ResourceCategory = 'briefing' | 'asset' | 'document' | 'reference';
export type EntityType = 'client' | 'content' | 'campaign' | 'task' | 'resource' | 'project' | 'project_stage' | 'project_deliverable';
export type ResourceEntityType = Extract<
  EntityType,
  'client' | 'content' | 'campaign' | 'project' | 'project_stage' | 'project_deliverable'
>;
export type SortDirection = 'asc' | 'desc';
export type WorkspaceRole = 'admin' | 'manager' | 'editor' | 'contributor' | 'viewer';
export type WorkspaceInvitationStatus = 'pending' | 'accepted' | 'revoked' | 'expired';
export type FileStorageProvider = 'mock' | 'local' | 'supabase' | 's3' | 'cloudinary' | 'external';
export type NotificationSource = 'digest' | 'invitation' | 'deadline' | 'activity';
export type NotificationPriority = 'low' | 'medium' | 'high';
export type WorkspaceMode = 'social_media' | 'filmmaker' | 'hybrid';
export type WorkspaceModule =
  | 'dashboard'
  | 'clients'
  | 'campaigns'
  | 'contents'
  | 'calendar'
  | 'tasks'
  | 'files'
  | 'settings'
  | 'projects'
  | 'production';

export type QueryPagination = {
  page?: number;
  pageSize?: number;
};

export type WorkspaceQuery<TSort extends string = string> = QueryPagination & {
  search?: string;
  sortBy?: TSort;
  sortDirection?: SortDirection;
  statuses?: string[];
};

export type QueryResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

export type AuditMetadata = {
  version?: number;
  createdAt?: string;
  updatedAt?: string;
  createdById?: string;
  updatedById?: string;
  archivedAt?: string;
  archivedById?: string;
};

export type FileAsset = {
  storageProvider?: FileStorageProvider;
  bucketName?: string;
  storageKey?: string;
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  previewUrl?: string;
};

export type User = {
  id: string;
  name: string;
  avatarUrl?: string;
  email: string;
  role: string;
};

export type Workspace = AuditMetadata & {
  id: string;
  name: string;
  slug: string;
};

export type WorkspaceMembership = AuditMetadata & {
  id: string;
  workspaceId: string;
  userId: string;
  role: WorkspaceRole;
  joinedAt: string;
};

export type WorkspaceAccessSummary = {
  workspace: Workspace;
  membership: WorkspaceMembership;
};

export type WorkspaceInvitation = AuditMetadata & {
  id: string;
  workspaceId: string;
  email: string;
  role: WorkspaceRole;
  status: WorkspaceInvitationStatus;
  invitedAt: string;
  expiresAt?: string;
  invitedById?: string;
  acceptedAt?: string;
  acceptedById?: string;
  revokedAt?: string;
  workspaceName?: string;
  workspaceSlug?: string;
  invitedByName?: string;
};

type WorkspaceScopedEntity = {
  workspaceId: string;
};

export type NotificationPreferences = {
  digestEnabled: boolean;
  deadlineAlertsEnabled: boolean;
  activityAlertsEnabled: boolean;
  invitationAlertsEnabled: boolean;
};

export type NotificationRead = WorkspaceScopedEntity & {
  id: string;
  userId: string;
  notificationKey: string;
  readAt: string;
  createdAt: string;
  updatedAt?: string;
};

export type NotificationItem = {
  key: string;
  source: NotificationSource;
  priority: NotificationPriority;
  title: string;
  description: string;
  createdAt: string;
  readAt?: string;
  href?: string;
  entityType?: EntityType | 'workspace';
  entityId?: string;
};

export type Client = WorkspaceScopedEntity & AuditMetadata & {
  id: string;
  name: string;
  avatarUrl?: string;
  niche: string;
  description: string;
  plan: string;
  status: ClientStatus;
  primaryContact: string;
  phone: string;
  email: string;
  socials: Partial<Record<SocialChannel, string>>;
  notes: string;
  startDate: string;
  nextDelivery?: string;
  monthlyContentQuota: number;
  ownerId?: string;
};

export type Content = WorkspaceScopedEntity & AuditMetadata & {
  id: string;
  title: string;
  clientId: string;
  campaignId?: string;
  type: ContentType;
  channel: SocialChannel;
  format: string;
  briefing: string;
  caption: string;
  deadline: string;
  publishDate?: string;
  assigneeId?: string;
  priority: PriorityLevel;
  status: ContentStatus;
  notes: string;
  referenceLinks: string[];
  createdAt: string;
  updatedAt: string;
};

export type Campaign = WorkspaceScopedEntity & AuditMetadata & {
  id: string;
  name: string;
  clientId: string;
  description: string;
  objective: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  assigneeId?: string;
  notes: string;
};

export type Project = WorkspaceScopedEntity & AuditMetadata & {
  id: string;
  name: string;
  clientId: string;
  type: string;
  description: string;
  objective: string;
  status: ProjectStatus;
  startDate: string;
  endDate?: string;
  deliveryDate?: string;
  assigneeId?: string;
  notes: string;
};

export type ProjectStage = WorkspaceScopedEntity & AuditMetadata & {
  id: string;
  projectId: string;
  name: string;
  stageType: string;
  status: ProjectStageStatus;
  startDate?: string;
  endDate?: string;
  assigneeId?: string;
  notes?: string;
};

export type ProjectDeliverable = WorkspaceScopedEntity & AuditMetadata & {
  id: string;
  projectId: string;
  name: string;
  format: string;
  version: number;
  status: DeliverableStatus;
  deliveryDate?: string;
  approvedAt?: string;
};

export type Task = WorkspaceScopedEntity & AuditMetadata & {
  id: string;
  title: string;
  clientId?: string;
  contentId?: string;
  campaignId?: string;
  projectId?: string;
  projectStageId?: string;
  projectDeliverableId?: string;
  description: string;
  assigneeId?: string;
  priority: PriorityLevel;
  deadline: string;
  status: TaskStatus;
  notes: string;
  createdAt: string;
  updatedAt?: string;
};

export type Resource = WorkspaceScopedEntity & AuditMetadata & {
  id: string;
  name: string;
  url: string;
  kind: ResourceKind;
  category: ResourceCategory;
  entityType: ResourceEntityType;
  entityId: string;
  createdAt: string;
  updatedAt?: string;
  addedById?: string;
  file?: FileAsset;
};

export type Activity = WorkspaceScopedEntity & {
  id: string;
  type:
    | 'client_created'
    | 'client_updated'
    | 'client_archived'
    | 'content_created'
    | 'content_updated'
    | 'content_status_changed'
    | 'content_archived'
    | 'content_duplicated'
    | 'campaign_created'
    | 'campaign_updated'
    | 'campaign_archived'
    | 'project_created'
    | 'project_updated'
    | 'project_archived'
    | 'project_stage_updated'
    | 'project_deliverable_ready'
    | 'project_deliverable_approved'
    | 'task_created'
    | 'task_updated'
    | 'task_completed'
    | 'resource_added'
    | 'settings_updated';
  entityType: EntityType | 'workspace';
  entityId: string;
  userId: string;
  title: string;
  description: string;
  createdAt: string;
};

export type WorkspaceSettings = {
  profileName: string;
  profileEmail: string;
  role: string;
  workspaceMode: WorkspaceMode;
  enabledModules: WorkspaceModule[];
  timezone: string;
  weekStartsOn: 'monday' | 'sunday';
  notificationDigest: string;
  notificationPreferences: NotificationPreferences;
  channels: Array<{ id: SocialChannel; label: string; enabled: boolean }>;
  contentTypes: Array<{ id: ContentType; label: string; enabled: boolean }>;
};

export type WorkspaceState = {
  workspace: Workspace | null;
  memberships: WorkspaceMembership[];
  users: User[];
  clients: Client[];
  contents: Content[];
  campaigns: Campaign[];
  projects: Project[];
  projectStages: ProjectStage[];
  projectDeliverables: ProjectDeliverable[];
  tasks: Task[];
  resources: Resource[];
  activities: Activity[];
  notificationReads: NotificationRead[];
  settings: WorkspaceSettings;
};

export type ToastTone = 'success' | 'error' | 'info';

export type Toast = {
  id: string;
  title: string;
  tone: ToastTone;
};

export type ClientFormValues = {
  name: string;
  avatarUrl?: string;
  niche: string;
  description: string;
  plan: string;
  status: ClientStatus;
  primaryContact: string;
  phone: string;
  email: string;
  socials: Partial<Record<SocialChannel, string>>;
  notes: string;
  startDate: string;
  nextDelivery?: string;
  monthlyContentQuota: number;
  ownerId?: string;
};

export type ContentFormValues = {
  title: string;
  clientId: string;
  campaignId?: string;
  type: ContentType;
  channel: SocialChannel;
  format: string;
  briefing: string;
  caption: string;
  deadline: string;
  publishDate?: string;
  assigneeId?: string;
  priority: PriorityLevel;
  status: ContentStatus;
  notes: string;
  referenceLinks: string[];
};

export type CampaignFormValues = {
  name: string;
  clientId: string;
  description: string;
  objective: string;
  startDate: string;
  endDate: string;
  status: CampaignStatus;
  assigneeId?: string;
  notes: string;
};

export type ProjectFormValues = {
  name: string;
  clientId: string;
  type: string;
  description: string;
  objective: string;
  status: ProjectStatus;
  startDate: string;
  endDate?: string;
  deliveryDate?: string;
  assigneeId?: string;
  notes: string;
};

export type ProjectStageFormValues = {
  projectId: string;
  name: string;
  stageType: string;
  status: ProjectStageStatus;
  startDate?: string;
  endDate?: string;
  assigneeId?: string;
  notes?: string;
};

export type ProjectDeliverableFormValues = {
  projectId: string;
  name: string;
  format: string;
  version: number;
  status: DeliverableStatus;
  deliveryDate?: string;
  approvedAt?: string;
};

export type TaskFormValues = {
  title: string;
  clientId?: string;
  contentId?: string;
  campaignId?: string;
  projectId?: string;
  projectStageId?: string;
  projectDeliverableId?: string;
  description: string;
  assigneeId?: string;
  priority: PriorityLevel;
  deadline: string;
  status: TaskStatus;
  notes: string;
};

export type ResourceFormValues = {
  name: string;
  url: string;
  kind: ResourceKind;
  category: ResourceCategory;
  entityType: ResourceEntityType;
  entityId: string;
  addedById?: string;
  file?: FileAsset;
  uploadFile?: File | null;
};

export type WorkspaceFormValues = {
  name: string;
  mode: WorkspaceMode;
};

export type WorkspaceInvitationFormValues = {
  email: string;
  role: WorkspaceRole;
};
