export type ClientStatus = 'active' | 'onboarding' | 'paused' | 'archived';
export type ContentType = 'post' | 'carousel' | 'reels' | 'story' | 'video' | 'campaign' | 'single';
export type SocialChannel = 'instagram' | 'facebook' | 'tiktok' | 'linkedin' | 'youtube' | 'x' | 'other';
export type ContentStatus = 'idea' | 'planned' | 'production' | 'ready' | 'published' | 'late' | 'archived';
export type CampaignStatus = 'planning' | 'active' | 'paused' | 'completed' | 'archived';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'late' | 'canceled';
export type PriorityLevel = 'low' | 'medium' | 'high' | 'urgent';
export type ResourceKind = 'file' | 'link';
export type ResourceCategory = 'briefing' | 'asset' | 'document' | 'reference';
export type EntityType = 'client' | 'content' | 'campaign' | 'task' | 'resource';

export type User = {
  id: string;
  name: string;
  avatarUrl?: string;
  email: string;
  role: string;
};

export type Client = {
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

export type Content = {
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

export type Campaign = {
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

export type Task = {
  id: string;
  title: string;
  clientId?: string;
  contentId?: string;
  campaignId?: string;
  description: string;
  assigneeId?: string;
  priority: PriorityLevel;
  deadline: string;
  status: TaskStatus;
  notes: string;
  createdAt: string;
};

export type Resource = {
  id: string;
  name: string;
  url: string;
  kind: ResourceKind;
  category: ResourceCategory;
  entityType: Extract<EntityType, 'client' | 'content' | 'campaign'>;
  entityId: string;
  createdAt: string;
  addedById?: string;
};

export type Activity = {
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
    | 'task_created'
    | 'task_updated'
    | 'task_completed'
    | 'resource_added'
    | 'settings_updated';
  entityType: EntityType;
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
  timezone: string;
  weekStartsOn: 'monday' | 'sunday';
  notificationDigest: string;
  channels: Array<{ id: SocialChannel; label: string; enabled: boolean }>;
  contentTypes: Array<{ id: ContentType; label: string; enabled: boolean }>;
};

export type WorkspaceState = {
  users: User[];
  clients: Client[];
  contents: Content[];
  campaigns: Campaign[];
  tasks: Task[];
  resources: Resource[];
  activities: Activity[];
  settings: WorkspaceSettings;
};

export type ToastTone = 'success' | 'error' | 'info';

export type Toast = {
  id: string;
  title: string;
  tone: ToastTone;
};

export type ClientFormValues = Omit<Client, 'id'>;
export type ContentFormValues = Omit<Content, 'id' | 'createdAt' | 'updatedAt'>;
export type CampaignFormValues = Omit<Campaign, 'id'>;
export type TaskFormValues = Omit<Task, 'id' | 'createdAt'>;
export type ResourceFormValues = Omit<Resource, 'id' | 'createdAt'>;
