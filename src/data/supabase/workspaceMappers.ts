import {
  Activity,
  Campaign,
  Client,
  Project,
  ProjectDeliverable,
  ProjectStage,
  NotificationPreferences,
  NotificationRead,
  Workspace,
  WorkspaceInvitation,
  WorkspaceInvitationStatus,
  WorkspaceMembership,
  WorkspaceMode,
  WorkspaceModule,
  WorkspaceRole,
  Content,
  FileStorageProvider,
  Resource,
  ResourceCategory,
  ResourceKind,
  SocialChannel,
  Task,
  User,
  WorkspaceSettings,
} from '../../types';
import { normalizeNotificationPreferences } from '../../domain/workspaceNotifications';
import {
  DEFAULT_WORKSPACE_MODE,
  normalizeEnabledModules,
  normalizeWorkspaceMode,
} from '../../utils/workspaceMode';

type ChannelMap = Partial<Record<SocialChannel, string>>;

export type WorkspaceRow = {
  id: string;
  name: string;
  slug: string;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type WorkspaceMemberRow = {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceMembership['role'];
  joined_at: string;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
  user?: UserRow | null;
};

export type WorkspaceInvitationRow = {
  id: string;
  workspace_id: string;
  email: string;
  email_normalized: string;
  role: WorkspaceRole;
  status: WorkspaceInvitationStatus;
  invited_at: string;
  expires_at: string;
  accepted_at: string | null;
  revoked_at: string | null;
  invited_by_id: string | null;
  accepted_by_id: string | null;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  workspace?: WorkspaceRow | null;
  invited_by_user?: UserRow | null;
};

export type UserRow = {
  id: string;
  name: string;
  avatar_url: string | null;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
};

export type ClientRow = {
  id: string;
  workspace_id: string;
  name: string;
  avatar_url: string | null;
  niche: string;
  description: string;
  plan: string;
  status: Client['status'];
  primary_contact: string;
  phone: string;
  email: string;
  socials_json: ChannelMap | null;
  notes: string;
  start_date: string;
  next_delivery: string | null;
  monthly_content_quota: number;
  owner_id: string | null;
  version: number;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type CampaignRow = {
  id: string;
  workspace_id: string;
  client_id: string;
  name: string;
  description: string;
  objective: string;
  start_date: string;
  end_date: string;
  status: Campaign['status'];
  assignee_id: string | null;
  notes: string;
  version: number;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type ContentRow = {
  id: string;
  workspace_id: string;
  client_id: string;
  campaign_id: string | null;
  title: string;
  type: Content['type'];
  channel: Content['channel'];
  format: string;
  briefing: string;
  caption: string;
  deadline: string;
  publish_date: string | null;
  assignee_id: string | null;
  priority: Content['priority'];
  status: Content['status'];
  notes: string;
  reference_links_json: string[] | null;
  version: number;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type ProjectRow = {
  id: string;
  workspace_id: string;
  client_id: string;
  name: string;
  type: string;
  description: string;
  objective: string;
  status: Project['status'];
  start_date: string;
  end_date: string | null;
  delivery_date: string | null;
  assignee_id: string | null;
  notes: string;
  version: number;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type ProjectStageRow = {
  id: string;
  workspace_id: string;
  project_id: string;
  name: string;
  stage_type: string;
  status: ProjectStage['status'];
  start_date: string | null;
  end_date: string | null;
  assignee_id: string | null;
  notes: string | null;
  version: number;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type ProjectDeliverableRow = {
  id: string;
  workspace_id: string;
  project_id: string;
  name: string;
  format: string;
  version: number;
  status: ProjectDeliverable['status'];
  delivery_date: string | null;
  approved_at: string | null;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type TaskRow = {
  id: string;
  workspace_id: string;
  client_id: string | null;
  content_id: string | null;
  campaign_id: string | null;
  project_id: string | null;
  project_stage_id: string | null;
  project_deliverable_id: string | null;
  title: string;
  description: string;
  assignee_id: string | null;
  priority: Task['priority'];
  deadline: string;
  status: Task['status'];
  notes: string;
  version: number;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type ResourceRow = {
  id: string;
  workspace_id: string;
  entity_type: Resource['entityType'];
  entity_id: string;
  name: string;
  url: string;
  kind: ResourceKind;
  category: ResourceCategory;
  storage_provider: string | null;
  storage_key: string | null;
  file_name: string | null;
  mime_type: string | null;
  size_bytes: number | null;
  preview_url: string | null;
  version: number;
  created_at: string;
  created_by_id: string | null;
  updated_at: string;
  updated_by_id: string | null;
  archived_at: string | null;
  archived_by_id: string | null;
};

export type ActivityRow = {
  id: string;
  workspace_id: string;
  type: Activity['type'];
  entity_type: Activity['entityType'];
  entity_id: string;
  user_id: string;
  title: string;
  description: string;
  created_at: string;
};

export type SettingsRow = {
  id: string;
  workspace_id: string;
  profile_name: string;
  profile_email: string;
  role: string;
  workspace_mode?: WorkspaceMode | null;
  enabled_modules_json?: WorkspaceModule[] | null;
  timezone: string;
  week_starts_on: WorkspaceSettings['weekStartsOn'];
  notification_digest: string;
  notification_preferences_json?: NotificationPreferences | null;
  channels_json: WorkspaceSettings['channels'];
  content_types_json: WorkspaceSettings['contentTypes'];
  updated_at: string;
  updated_by_id: string | null;
};

export type NotificationReadRow = {
  id: string;
  workspace_id: string;
  user_id: string;
  notification_key: string;
  read_at: string;
  created_at: string;
  updated_at: string;
};

function toChannelMap(value: unknown): ChannelMap {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const entries = Object.entries(value as Record<string, unknown>).filter(
    ([, entryValue]) => typeof entryValue === 'string' && entryValue.trim().length > 0,
  );

  return Object.fromEntries(entries) as ChannelMap;
}

export function mapUserRow(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    avatarUrl: row.avatar_url ?? undefined,
    email: row.email,
    role: row.role,
  };
}

export function mapWorkspaceRow(row: WorkspaceRow): Workspace {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapWorkspaceMemberRow(row: WorkspaceMemberRow): WorkspaceMembership {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    userId: row.user_id,
    role: row.role,
    joinedAt: row.joined_at,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapWorkspaceInvitationRow(row: WorkspaceInvitationRow): WorkspaceInvitation {
  const isExpired = row.status === 'pending' && new Date(row.expires_at).getTime() < Date.now();

  return {
    id: row.id,
    workspaceId: row.workspace_id,
    email: row.email,
    role: row.role,
    status: isExpired ? 'expired' : row.status,
    invitedAt: row.invited_at,
    expiresAt: row.expires_at,
    invitedById: row.invited_by_id ?? undefined,
    acceptedAt: row.accepted_at ?? undefined,
    acceptedById: row.accepted_by_id ?? undefined,
    revokedAt: row.revoked_at ?? undefined,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    workspaceName: row.workspace?.name ?? undefined,
    workspaceSlug: row.workspace?.slug ?? undefined,
    invitedByName: row.invited_by_user?.name ?? undefined,
  };
}

export function mapClientRow(row: ClientRow): Client {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    name: row.name,
    avatarUrl: row.avatar_url ?? undefined,
    niche: row.niche,
    description: row.description,
    plan: row.plan,
    status: row.status,
    primaryContact: row.primary_contact,
    phone: row.phone,
    email: row.email,
    socials: toChannelMap(row.socials_json),
    notes: row.notes,
    startDate: row.start_date,
    nextDelivery: row.next_delivery ?? undefined,
    monthlyContentQuota: row.monthly_content_quota,
    ownerId: row.owner_id ?? undefined,
    version: row.version,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapCampaignRow(row: CampaignRow): Campaign {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    clientId: row.client_id,
    name: row.name,
    description: row.description,
    objective: row.objective,
    startDate: row.start_date,
    endDate: row.end_date,
    status: row.status,
    assigneeId: row.assignee_id ?? undefined,
    notes: row.notes,
    version: row.version,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapContentRow(row: ContentRow): Content {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    clientId: row.client_id,
    campaignId: row.campaign_id ?? undefined,
    title: row.title,
    type: row.type,
    channel: row.channel,
    format: row.format,
    briefing: row.briefing,
    caption: row.caption,
    deadline: row.deadline,
    publishDate: row.publish_date ?? undefined,
    assigneeId: row.assignee_id ?? undefined,
    priority: row.priority,
    status: row.status,
    notes: row.notes,
    referenceLinks: Array.isArray(row.reference_links_json) ? row.reference_links_json.filter(Boolean) : [],
    version: row.version,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapProjectRow(row: ProjectRow): Project {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    clientId: row.client_id,
    name: row.name,
    type: row.type,
    description: row.description,
    objective: row.objective,
    status: row.status,
    startDate: row.start_date,
    endDate: row.end_date ?? undefined,
    deliveryDate: row.delivery_date ?? undefined,
    assigneeId: row.assignee_id ?? undefined,
    notes: row.notes,
    version: row.version,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapProjectStageRow(row: ProjectStageRow): ProjectStage {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    projectId: row.project_id,
    name: row.name,
    stageType: row.stage_type,
    status: row.status,
    startDate: row.start_date ?? undefined,
    endDate: row.end_date ?? undefined,
    assigneeId: row.assignee_id ?? undefined,
    notes: row.notes ?? undefined,
    version: row.version,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapProjectDeliverableRow(row: ProjectDeliverableRow): ProjectDeliverable {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    projectId: row.project_id,
    name: row.name,
    format: row.format,
    version: row.version,
    status: row.status,
    deliveryDate: row.delivery_date ?? undefined,
    approvedAt: row.approved_at ?? undefined,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapTaskRow(row: TaskRow): Task {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    clientId: row.client_id ?? undefined,
    contentId: row.content_id ?? undefined,
    campaignId: row.campaign_id ?? undefined,
    projectId: row.project_id ?? undefined,
    projectStageId: row.project_stage_id ?? undefined,
    projectDeliverableId: row.project_deliverable_id ?? undefined,
    title: row.title,
    description: row.description,
    assigneeId: row.assignee_id ?? undefined,
    priority: row.priority,
    deadline: row.deadline,
    status: row.status,
    notes: row.notes,
    version: row.version,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
  };
}

export function mapResourceRow(row: ResourceRow): Resource {
  const isFile = row.kind === 'file';

  return {
    id: row.id,
    workspaceId: row.workspace_id,
    name: row.name,
    url: row.url,
    kind: row.kind,
    category: row.category,
    entityType: row.entity_type,
    entityId: row.entity_id,
    createdAt: row.created_at,
    createdById: row.created_by_id ?? undefined,
    updatedAt: row.updated_at,
    updatedById: row.updated_by_id ?? undefined,
    archivedAt: row.archived_at ?? undefined,
    archivedById: row.archived_by_id ?? undefined,
    version: row.version,
    addedById: row.created_by_id ?? undefined,
    file: isFile
      ? {
          storageProvider: (row.storage_provider as FileStorageProvider | null) ?? undefined,
          bucketName: row.storage_provider === 'supabase' ? 'workspace-assets' : undefined,
          storageKey: row.storage_key ?? undefined,
          fileName: row.file_name ?? undefined,
          mimeType: row.mime_type ?? undefined,
          sizeBytes: row.size_bytes ?? undefined,
          previewUrl: row.preview_url ?? undefined,
        }
      : undefined,
  };
}

export function mapActivityRow(row: ActivityRow): Activity {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    type: row.type,
    entityType: row.entity_type,
    entityId: row.entity_id,
    userId: row.user_id,
    title: row.title,
    description: row.description,
    createdAt: row.created_at,
  };
}

export function mapSettingsRow(row: SettingsRow): WorkspaceSettings {
  const workspaceMode = normalizeWorkspaceMode(row.workspace_mode ?? DEFAULT_WORKSPACE_MODE);
  return {
    profileName: row.profile_name,
    profileEmail: row.profile_email,
    role: row.role,
    workspaceMode,
    enabledModules: normalizeEnabledModules(workspaceMode, row.enabled_modules_json),
    timezone: row.timezone,
    weekStartsOn: row.week_starts_on,
    notificationDigest: row.notification_digest,
    notificationPreferences: normalizeNotificationPreferences(row.notification_preferences_json),
    channels: Array.isArray(row.channels_json) ? row.channels_json : [],
    contentTypes: Array.isArray(row.content_types_json) ? row.content_types_json : [],
  };
}

export function mapNotificationReadRow(row: NotificationReadRow): NotificationRead {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    userId: row.user_id,
    notificationKey: row.notification_key,
    readAt: row.read_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function toWorkspaceRow(workspace: Workspace): WorkspaceRow {
  const now = new Date().toISOString();
  return {
    id: workspace.id,
    name: workspace.name,
    slug: workspace.slug,
    created_at: workspace.createdAt ?? now,
    created_by_id: workspace.createdById ?? null,
    updated_at: workspace.updatedAt ?? workspace.createdAt ?? now,
    updated_by_id: workspace.updatedById ?? null,
    archived_at: workspace.archivedAt ?? null,
    archived_by_id: workspace.archivedById ?? null,
  };
}

export function toWorkspaceMemberRow(membership: WorkspaceMembership): WorkspaceMemberRow {
  const now = new Date().toISOString();
  return {
    id: membership.id,
    workspace_id: membership.workspaceId,
    user_id: membership.userId,
    role: membership.role,
    joined_at: membership.joinedAt ?? membership.createdAt ?? now,
    created_at: membership.createdAt ?? membership.joinedAt ?? now,
    created_by_id: membership.createdById ?? null,
    updated_at: membership.updatedAt ?? membership.createdAt ?? now,
    updated_by_id: membership.updatedById ?? null,
    archived_at: membership.archivedAt ?? null,
    archived_by_id: membership.archivedById ?? null,
  };
}

export function toUserRow(user: User): UserRow {
  const now = new Date().toISOString();
  return {
    id: user.id,
    name: user.name,
    avatar_url: user.avatarUrl ?? null,
    email: user.email,
    role: user.role,
    created_at: now,
    updated_at: now,
  };
}

export function toClientRow(client: Client): ClientRow {
  return {
    id: client.id,
    workspace_id: client.workspaceId,
    name: client.name,
    avatar_url: client.avatarUrl ?? null,
    niche: client.niche,
    description: client.description,
    plan: client.plan,
    status: client.status,
    primary_contact: client.primaryContact,
    phone: client.phone,
    email: client.email,
    socials_json: client.socials,
    notes: client.notes,
    start_date: client.startDate,
    next_delivery: client.nextDelivery || null,
    monthly_content_quota: client.monthlyContentQuota,
    owner_id: client.ownerId ?? null,
    version: client.version ?? 1,
    created_at: client.createdAt ?? client.startDate,
    created_by_id: client.createdById ?? null,
    updated_at: client.updatedAt ?? client.createdAt ?? client.startDate,
    updated_by_id: client.updatedById ?? null,
    archived_at: client.archivedAt ?? null,
    archived_by_id: client.archivedById ?? null,
  };
}

export function toCampaignRow(campaign: Campaign): CampaignRow {
  return {
    id: campaign.id,
    workspace_id: campaign.workspaceId,
    client_id: campaign.clientId,
    name: campaign.name,
    description: campaign.description,
    objective: campaign.objective,
    start_date: campaign.startDate,
    end_date: campaign.endDate,
    status: campaign.status,
    assignee_id: campaign.assigneeId ?? null,
    notes: campaign.notes,
    version: campaign.version ?? 1,
    created_at: campaign.createdAt ?? campaign.startDate,
    created_by_id: campaign.createdById ?? null,
    updated_at: campaign.updatedAt ?? campaign.createdAt ?? campaign.startDate,
    updated_by_id: campaign.updatedById ?? null,
    archived_at: campaign.archivedAt ?? null,
    archived_by_id: campaign.archivedById ?? null,
  };
}

export function toContentRow(content: Content): ContentRow {
  return {
    id: content.id,
    workspace_id: content.workspaceId,
    client_id: content.clientId,
    campaign_id: content.campaignId ?? null,
    title: content.title,
    type: content.type,
    channel: content.channel,
    format: content.format,
    briefing: content.briefing,
    caption: content.caption,
    deadline: content.deadline,
    publish_date: content.publishDate ?? null,
    assignee_id: content.assigneeId ?? null,
    priority: content.priority,
    status: content.status,
    notes: content.notes,
    reference_links_json: content.referenceLinks,
    version: content.version ?? 1,
    created_at: content.createdAt,
    created_by_id: content.createdById ?? null,
    updated_at: content.updatedAt,
    updated_by_id: content.updatedById ?? null,
    archived_at: content.archivedAt ?? null,
    archived_by_id: content.archivedById ?? null,
  };
}

export function toProjectRow(project: Project): ProjectRow {
  return {
    id: project.id,
    workspace_id: project.workspaceId,
    client_id: project.clientId,
    name: project.name,
    type: project.type,
    description: project.description,
    objective: project.objective,
    status: project.status,
    start_date: project.startDate,
    end_date: project.endDate ?? null,
    delivery_date: project.deliveryDate ?? null,
    assignee_id: project.assigneeId ?? null,
    notes: project.notes,
    version: project.version ?? 1,
    created_at: project.createdAt ?? project.startDate,
    created_by_id: project.createdById ?? null,
    updated_at: project.updatedAt ?? project.createdAt ?? project.startDate,
    updated_by_id: project.updatedById ?? null,
    archived_at: project.archivedAt ?? null,
    archived_by_id: project.archivedById ?? null,
  };
}

export function toProjectStageRow(stage: ProjectStage): ProjectStageRow {
  const now = new Date().toISOString();
  const createdAt = stage.createdAt ?? stage.startDate ?? now;
  return {
    id: stage.id,
    workspace_id: stage.workspaceId,
    project_id: stage.projectId,
    name: stage.name,
    stage_type: stage.stageType,
    status: stage.status,
    start_date: stage.startDate ?? null,
    end_date: stage.endDate ?? null,
    assignee_id: stage.assigneeId ?? null,
    notes: stage.notes ?? null,
    version: stage.version ?? 1,
    created_at: createdAt,
    created_by_id: stage.createdById ?? null,
    updated_at: stage.updatedAt ?? createdAt,
    updated_by_id: stage.updatedById ?? null,
    archived_at: stage.archivedAt ?? null,
    archived_by_id: stage.archivedById ?? null,
  };
}

export function toProjectDeliverableRow(deliverable: ProjectDeliverable): ProjectDeliverableRow {
  const now = new Date().toISOString();
  const createdAt = deliverable.createdAt ?? deliverable.deliveryDate ?? now;
  return {
    id: deliverable.id,
    workspace_id: deliverable.workspaceId,
    project_id: deliverable.projectId,
    name: deliverable.name,
    format: deliverable.format,
    version: deliverable.version,
    status: deliverable.status,
    delivery_date: deliverable.deliveryDate ?? null,
    approved_at: deliverable.approvedAt ?? null,
    created_at: createdAt,
    created_by_id: deliverable.createdById ?? null,
    updated_at: deliverable.updatedAt ?? createdAt,
    updated_by_id: deliverable.updatedById ?? null,
    archived_at: deliverable.archivedAt ?? null,
    archived_by_id: deliverable.archivedById ?? null,
  };
}

export function toTaskRow(task: Task): TaskRow {
  return {
    id: task.id,
    workspace_id: task.workspaceId,
    client_id: task.clientId ?? null,
    content_id: task.contentId ?? null,
    campaign_id: task.campaignId ?? null,
    project_id: task.projectId ?? null,
    project_stage_id: task.projectStageId ?? null,
    project_deliverable_id: task.projectDeliverableId ?? null,
    title: task.title,
    description: task.description,
    assignee_id: task.assigneeId ?? null,
    priority: task.priority,
    deadline: task.deadline,
    status: task.status,
    notes: task.notes,
    version: task.version ?? 1,
    created_at: task.createdAt,
    created_by_id: task.createdById ?? null,
    updated_at: task.updatedAt ?? task.createdAt,
    updated_by_id: task.updatedById ?? null,
    archived_at: task.archivedAt ?? null,
    archived_by_id: task.archivedById ?? null,
  };
}

export function toResourceRow(resource: Resource): ResourceRow {
  return {
    id: resource.id,
    workspace_id: resource.workspaceId,
    entity_type: resource.entityType,
    entity_id: resource.entityId,
    name: resource.name,
    url: resource.url,
    kind: resource.kind,
    category: resource.category,
    storage_provider: resource.file?.storageProvider ?? null,
    storage_key: resource.file?.storageKey ?? null,
    file_name: resource.file?.fileName ?? null,
    mime_type: resource.file?.mimeType ?? null,
    size_bytes: resource.file?.sizeBytes ?? null,
    preview_url: resource.file?.previewUrl ?? null,
    version: resource.version ?? 1,
    created_at: resource.createdAt,
    created_by_id: resource.createdById ?? resource.addedById ?? null,
    updated_at: resource.updatedAt ?? resource.createdAt,
    updated_by_id: resource.updatedById ?? resource.createdById ?? resource.addedById ?? null,
    archived_at: resource.archivedAt ?? null,
    archived_by_id: resource.archivedById ?? null,
  };
}

export function toActivityRow(activity: Activity): ActivityRow {
  return {
    id: activity.id,
    workspace_id: activity.workspaceId,
    type: activity.type,
    entity_type: activity.entityType,
    entity_id: activity.entityId,
    user_id: activity.userId,
    title: activity.title,
    description: activity.description,
    created_at: activity.createdAt,
  };
}

export function toSettingsRow(settings: WorkspaceSettings, workspaceId: string, updatedById?: string | null): SettingsRow {
  const workspaceMode = normalizeWorkspaceMode(settings.workspaceMode);
  return {
    id: `settings-${workspaceId}`,
    workspace_id: workspaceId,
    profile_name: settings.profileName,
    profile_email: settings.profileEmail,
    role: settings.role,
    workspace_mode: workspaceMode,
    enabled_modules_json: normalizeEnabledModules(workspaceMode, settings.enabledModules),
    timezone: settings.timezone,
    week_starts_on: settings.weekStartsOn,
    notification_digest: settings.notificationDigest,
    notification_preferences_json: normalizeNotificationPreferences(settings.notificationPreferences),
    channels_json: settings.channels,
    content_types_json: settings.contentTypes,
    updated_at: new Date().toISOString(),
    updated_by_id: updatedById ?? null,
  };
}

export function toNotificationReadRow(item: NotificationRead): NotificationReadRow {
  return {
    id: item.id,
    workspace_id: item.workspaceId,
    user_id: item.userId,
    notification_key: item.notificationKey,
    read_at: item.readAt,
    created_at: item.createdAt,
    updated_at: item.updatedAt ?? item.readAt,
  };
}
