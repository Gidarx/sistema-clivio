import {
  Campaign,
  Client,
  Content,
  NotificationRead,
  Project,
  ProjectDeliverable,
  ProjectStage,
  Resource,
  Task,
  User,
  Workspace,
  WorkspaceMembership,
  WorkspaceMode,
  WorkspaceSettings,
  WorkspaceState,
} from '../types';
import { mockWorkspace } from '../mockData';
import { createDefaultNotificationPreferences, normalizeNotificationPreferences } from '../domain/workspaceNotifications';
import {
  DEFAULT_WORKSPACE_MODE,
  getDefaultEnabledModules,
  normalizeEnabledModules,
  normalizeWorkspaceMode,
} from '../utils/workspaceMode';

export const WORKSPACE_STORAGE_KEY = 'clivio-operational-workspace-v3';
export const DEFAULT_ACTOR_ID = 'user-1';
export const DEFAULT_WORKSPACE_ID = 'workspace-demo';

export const DEFAULT_WORKSPACE_CHANNELS: WorkspaceSettings['channels'] = [
  { id: 'instagram', label: 'Instagram', enabled: true },
  { id: 'facebook', label: 'Facebook', enabled: true },
  { id: 'tiktok', label: 'TikTok', enabled: true },
  { id: 'linkedin', label: 'LinkedIn', enabled: true },
  { id: 'youtube', label: 'YouTube', enabled: true },
  { id: 'x', label: 'X / Twitter', enabled: true },
  { id: 'other', label: 'Outro', enabled: true },
];

export const DEFAULT_WORKSPACE_CONTENT_TYPES: WorkspaceSettings['contentTypes'] = [
  { id: 'post', label: 'Post', enabled: true },
  { id: 'carousel', label: 'Carrossel', enabled: true },
  { id: 'reels', label: 'Reels', enabled: true },
  { id: 'story', label: 'Story', enabled: true },
  { id: 'video', label: 'Video', enabled: true },
  { id: 'campaign', label: 'Campanha', enabled: true },
  { id: 'single', label: 'Peça avulsa', enabled: true },
];

export type WorkspaceRepository = {
  load: () => WorkspaceState;
  save: (state: WorkspaceState) => void;
  reset: () => WorkspaceState;
};

function getNow() {
  return new Date().toISOString();
}

function readWorkspaceBootstrapMode() {
  if (typeof process !== 'undefined' && process.env?.VITE_WORKSPACE_BOOTSTRAP_MODE) {
    return process.env.VITE_WORKSPACE_BOOTSTRAP_MODE;
  }

  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  return metaEnv?.VITE_WORKSPACE_BOOTSTRAP_MODE;
}

export function buildWorkspaceSlug(input: string) {
  const normalized = input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'workspace';
}

function buildWorkspaceName(currentUser?: User) {
  return currentUser?.name?.trim() ? `${currentUser.name.trim()} Workspace` : 'Clivio Studio';
}

function createSettingsRoleLabel(currentUser?: User) {
  return currentUser?.role?.trim() || 'Coordenacao';
}
export function createDefaultWorkspaceSettings(
  currentUser?: User,
  workspaceMode: WorkspaceMode = DEFAULT_WORKSPACE_MODE,
): WorkspaceSettings {
  const profileName = currentUser?.name?.trim() || 'Novo workspace';
  const profileEmail = currentUser?.email?.trim() || '';
  const role = createSettingsRoleLabel(currentUser);
  return {
    profileName,
    profileEmail,
    role,
    workspaceMode,
    enabledModules: getDefaultEnabledModules(workspaceMode),
    timezone: 'America/Sao_Paulo',
    weekStartsOn: 'monday',
    notificationDigest: '09:00',
    notificationPreferences: createDefaultNotificationPreferences(),
    channels: DEFAULT_WORKSPACE_CHANNELS.map((channel) => ({ ...channel })),
    contentTypes: DEFAULT_WORKSPACE_CONTENT_TYPES.map((contentType) => ({ ...contentType })),
  };
}
export function createEmptyWorkspaceState(currentUser?: User): WorkspaceState {
  const actorId = currentUser?.id ?? DEFAULT_ACTOR_ID;
  const now = getNow();
  const workspaceName = buildWorkspaceName(currentUser);

  return normalizeWorkspaceState(
    mergeCurrentUserIntoWorkspace(
      {
        workspace: {
          id: DEFAULT_WORKSPACE_ID,
          name: workspaceName,
          slug: buildWorkspaceSlug(workspaceName),
          createdAt: now,
          updatedAt: now,
          createdById: actorId,
          updatedById: actorId,
          version: 1,
        },
        memberships: [],
        users: [],
        clients: [],
        campaigns: [],
        contents: [],
        projects: [],
        projectStages: [],
        projectDeliverables: [],
        tasks: [],
        resources: [],
        activities: [],
        notificationReads: [],
        settings: createDefaultWorkspaceSettings(currentUser),
      },
      currentUser,
    ),
    actorId,
  );
}

function normalizeNotificationRead(read: NotificationRead, workspaceId: string, actorId: string): NotificationRead {
  const createdAt = read.createdAt ?? read.readAt ?? getNow();
  return {
    ...read,
    workspaceId: read.workspaceId ?? workspaceId,
    userId: read.userId ?? actorId,
    readAt: read.readAt ?? createdAt,
    createdAt,
    updatedAt: read.updatedAt ?? read.readAt ?? createdAt,
  };
}

function normalizeWorkspace(workspace: Workspace | null | undefined, actorId: string): Workspace {
  const now = getNow();
  return {
    id: workspace?.id ?? DEFAULT_WORKSPACE_ID,
    name: workspace?.name ?? 'Clivio Studio',
    slug: workspace?.slug ?? 'clivio-studio',
    createdAt: workspace?.createdAt ?? now,
    updatedAt: workspace?.updatedAt ?? workspace?.createdAt ?? now,
    createdById: workspace?.createdById ?? actorId,
    updatedById: workspace?.updatedById ?? workspace?.createdById ?? actorId,
    archivedAt: workspace?.archivedAt,
    archivedById: workspace?.archivedById,
    version: workspace?.version ?? 1,
  };
}
function normalizeWorkspaceSettings(settings: WorkspaceSettings | null | undefined, currentUser?: User): WorkspaceSettings {
  const baseSettings = createDefaultWorkspaceSettings(currentUser);
  const workspaceMode = normalizeWorkspaceMode(settings?.workspaceMode);
  return {
    profileName: settings?.profileName ?? baseSettings.profileName,
    profileEmail: settings?.profileEmail ?? baseSettings.profileEmail,
    role: settings?.role ?? baseSettings.role,
    workspaceMode,
    enabledModules: normalizeEnabledModules(workspaceMode, settings?.enabledModules),
    timezone: settings?.timezone ?? baseSettings.timezone,
    weekStartsOn: settings?.weekStartsOn ?? baseSettings.weekStartsOn,
    notificationDigest: settings?.notificationDigest ?? baseSettings.notificationDigest,
    notificationPreferences: normalizeNotificationPreferences(settings?.notificationPreferences),
    channels:
      Array.isArray(settings?.channels) && settings.channels.length
        ? settings.channels
        : baseSettings.channels.map((channel) => ({ ...channel })),
    contentTypes:
      Array.isArray(settings?.contentTypes) && settings.contentTypes.length
        ? settings.contentTypes
        : baseSettings.contentTypes.map((contentType) => ({ ...contentType })),
  };
}
function normalizeMembership(
  membership: WorkspaceMembership,
  workspaceId: string,
  fallbackRole: WorkspaceMembership['role'],
  actorId: string,
): WorkspaceMembership {
  const createdAt = membership.createdAt ?? membership.joinedAt ?? getNow();
  return {
    ...membership,
    workspaceId,
    role: membership.role ?? fallbackRole,
    joinedAt: membership.joinedAt ?? createdAt,
    createdAt,
    updatedAt: membership.updatedAt ?? createdAt,
    createdById: membership.createdById ?? actorId,
    updatedById: membership.updatedById ?? membership.createdById ?? actorId,
    version: membership.version ?? 1,
  };
}

function normalizeClient(client: Client): Client {
  const createdAt = client.createdAt ?? client.startDate ?? getNow();
  return {
    ...client,
    workspaceId: client.workspaceId ?? DEFAULT_WORKSPACE_ID,
    createdAt,
    updatedAt: client.updatedAt ?? createdAt,
    createdById: client.createdById ?? DEFAULT_ACTOR_ID,
    updatedById: client.updatedById ?? client.createdById ?? DEFAULT_ACTOR_ID,
    version: client.version ?? 1,
  };
}

function normalizeCampaign(campaign: Campaign): Campaign {
  const createdAt = campaign.createdAt ?? campaign.startDate ?? getNow();
  return {
    ...campaign,
    workspaceId: campaign.workspaceId ?? DEFAULT_WORKSPACE_ID,
    createdAt,
    updatedAt: campaign.updatedAt ?? createdAt,
    createdById: campaign.createdById ?? DEFAULT_ACTOR_ID,
    updatedById: campaign.updatedById ?? campaign.createdById ?? DEFAULT_ACTOR_ID,
    version: campaign.version ?? 1,
  };
}

function normalizeContent(content: Content): Content {
  const createdAt = content.createdAt ?? getNow();
  return {
    ...content,
    workspaceId: content.workspaceId ?? DEFAULT_WORKSPACE_ID,
    createdAt,
    updatedAt: content.updatedAt ?? createdAt,
    createdById: content.createdById ?? DEFAULT_ACTOR_ID,
    updatedById: content.updatedById ?? content.createdById ?? DEFAULT_ACTOR_ID,
    version: content.version ?? 1,
  };
}

function normalizeProject(project: Project): Project {
  const createdAt = project.createdAt ?? project.startDate ?? getNow();
  return {
    ...project,
    workspaceId: project.workspaceId ?? DEFAULT_WORKSPACE_ID,
    createdAt,
    updatedAt: project.updatedAt ?? createdAt,
    createdById: project.createdById ?? DEFAULT_ACTOR_ID,
    updatedById: project.updatedById ?? project.createdById ?? DEFAULT_ACTOR_ID,
    version: project.version ?? 1,
  };
}

function normalizeProjectStage(stage: ProjectStage): ProjectStage {
  const createdAt = stage.createdAt ?? stage.startDate ?? getNow();
  return {
    ...stage,
    workspaceId: stage.workspaceId ?? DEFAULT_WORKSPACE_ID,
    createdAt,
    updatedAt: stage.updatedAt ?? createdAt,
    createdById: stage.createdById ?? DEFAULT_ACTOR_ID,
    updatedById: stage.updatedById ?? stage.createdById ?? DEFAULT_ACTOR_ID,
    version: stage.version ?? 1,
  };
}

function normalizeProjectDeliverable(deliverable: ProjectDeliverable): ProjectDeliverable {
  const createdAt = deliverable.createdAt ?? deliverable.deliveryDate ?? getNow();
  return {
    ...deliverable,
    workspaceId: deliverable.workspaceId ?? DEFAULT_WORKSPACE_ID,
    createdAt,
    updatedAt: deliverable.updatedAt ?? createdAt,
    createdById: deliverable.createdById ?? DEFAULT_ACTOR_ID,
    updatedById: deliverable.updatedById ?? deliverable.createdById ?? DEFAULT_ACTOR_ID,
    version: deliverable.version ?? 1,
  };
}

function normalizeTask(task: Task): Task {
  const createdAt = task.createdAt ?? getNow();
  return {
    ...task,
    workspaceId: task.workspaceId ?? DEFAULT_WORKSPACE_ID,
    createdAt,
    updatedAt: task.updatedAt ?? createdAt,
    createdById: task.createdById ?? DEFAULT_ACTOR_ID,
    updatedById: task.updatedById ?? task.createdById ?? DEFAULT_ACTOR_ID,
    version: task.version ?? 1,
  };
}

function inferFileName(resource: Resource) {
  if (resource.file?.fileName) return resource.file.fileName;
  if (resource.kind === 'link') return resource.name;
  const chunks = resource.url.split('/').filter(Boolean);
  return chunks[chunks.length - 1] || resource.name;
}

function normalizeResource(resource: Resource): Resource {
  const createdAt = resource.createdAt ?? getNow();
  const createdById = resource.createdById ?? resource.addedById ?? DEFAULT_ACTOR_ID;
  return {
    ...resource,
    workspaceId: resource.workspaceId ?? DEFAULT_WORKSPACE_ID,
    createdAt,
    updatedAt: resource.updatedAt ?? createdAt,
    addedById: resource.addedById ?? createdById,
    createdById,
    updatedById: resource.updatedById ?? createdById,
    version: resource.version ?? 1,
    file:
      resource.kind === 'file'
        ? {
            storageProvider: resource.file?.storageProvider ?? 'mock',
            bucketName: resource.file?.bucketName ?? (resource.file?.storageProvider === 'supabase' ? 'workspace-assets' : undefined),
            storageKey: resource.file?.storageKey ?? resource.url,
            fileName: inferFileName(resource),
            mimeType: resource.file?.mimeType,
            sizeBytes: resource.file?.sizeBytes,
            previewUrl: resource.file?.previewUrl ?? resource.url,
          }
        : resource.file,
  };
}

function withActorId(state: WorkspaceState, actorId: string) {
  const workspaceId = state.workspace?.id ?? DEFAULT_WORKSPACE_ID;
  return {
    ...state,
    workspace: normalizeWorkspace(state.workspace, actorId),
    memberships: state.memberships.map((membership) => normalizeMembership(membership, workspaceId, 'editor', actorId)),
    clients: state.clients.map((client) => (client.createdById ? client : { ...client, createdById: actorId, updatedById: actorId })),
    campaigns: state.campaigns.map((campaign) =>
      campaign.createdById ? campaign : { ...campaign, createdById: actorId, updatedById: actorId },
    ),
    contents: state.contents.map((content) => (content.createdById ? content : { ...content, createdById: actorId, updatedById: actorId })),
    projects: state.projects.map((project) => (project.createdById ? project : { ...project, createdById: actorId, updatedById: actorId })),
    projectStages: state.projectStages.map((stage) =>
      stage.createdById ? stage : { ...stage, createdById: actorId, updatedById: actorId },
    ),
    projectDeliverables: state.projectDeliverables.map((deliverable) =>
      deliverable.createdById ? deliverable : { ...deliverable, createdById: actorId, updatedById: actorId },
    ),
    tasks: state.tasks.map((task) => (task.createdById ? task : { ...task, createdById: actorId, updatedById: actorId })),
    resources: state.resources.map((resource) =>
      resource.createdById ? resource : { ...resource, createdById: actorId, updatedById: actorId, addedById: resource.addedById ?? actorId },
    ),
    activities: state.activities.map((activity) => (activity.userId ? activity : { ...activity, userId: actorId })),
  };
}

export function mergeCurrentUserIntoWorkspace(state: WorkspaceState, currentUser?: User): WorkspaceState {
  if (!currentUser) return state;

  const existingIndex = state.users.findIndex((user) => user.id === currentUser.id);
  const hasMembership = state.memberships.some((membership) => membership.userId === currentUser.id && membership.archivedAt == null);

  const nextMemberships = hasMembership
    ? state.memberships
    : [
        ...state.memberships,
        {
          id: `membership-${currentUser.id}`,
          workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
          userId: currentUser.id,
          role: (state.memberships.length ? 'editor' : 'admin') as WorkspaceMembership['role'],
          joinedAt: getNow(),
          createdAt: getNow(),
          updatedAt: getNow(),
          createdById: currentUser.id,
          updatedById: currentUser.id,
          version: 1,
        },
      ];

  if (existingIndex >= 0) {
    const nextUsers = [...state.users];
    nextUsers[existingIndex] = {
      ...nextUsers[existingIndex],
      ...currentUser,
      avatarUrl: currentUser.avatarUrl ?? nextUsers[existingIndex].avatarUrl,
    };
    return { ...state, users: nextUsers, memberships: nextMemberships };
  }

  return {
    ...state,
    users: [currentUser, ...state.users],
    memberships: nextMemberships,
  };
}

export function createBootstrapWorkspaceState(currentUser?: User) {
  if (readWorkspaceBootstrapMode() === 'mock') {
    const actorId = currentUser?.id ?? DEFAULT_ACTOR_ID;
    return normalizeWorkspaceState(mergeCurrentUserIntoWorkspace(mockWorkspace, currentUser), actorId);
  }

  return createEmptyWorkspaceState(currentUser);
}

export function isWorkspaceBusinessEmpty(state: WorkspaceState) {
  return (
    !state.clients.length &&
    !state.campaigns.length &&
    !state.contents.length &&
    !state.projects.length &&
    !state.projectStages.length &&
    !state.projectDeliverables.length &&
    !state.tasks.length &&
    !state.resources.length
  );
}

export function normalizeWorkspaceState(state: WorkspaceState, actorId = DEFAULT_ACTOR_ID): WorkspaceState {
  const normalizedWorkspace = normalizeWorkspace(state.workspace, actorId);
  const workspaceId = normalizedWorkspace.id;
  const memberships = state.memberships ?? [];
  const users = state.users ?? [];
  const clients = state.clients ?? [];
  const campaigns = state.campaigns ?? [];
  const contents = state.contents ?? [];
  const projects = state.projects ?? [];
  const projectStages = state.projectStages ?? [];
  const projectDeliverables = state.projectDeliverables ?? [];
  const tasks = state.tasks ?? [];
  const resources = state.resources ?? [];
  const activities = state.activities ?? [];
  const notificationReads = state.notificationReads ?? [];
  const fallbackMemberships =
    memberships.length > 0
      ? memberships
      : users.map((user, index) => ({
          id: `membership-${user.id}`,
          workspaceId,
          userId: user.id,
          role: (index === 0 || user.id === actorId ? 'admin' : 'editor') as WorkspaceMembership['role'],
          joinedAt: getNow(),
          createdAt: getNow(),
          updatedAt: getNow(),
          createdById: actorId,
          updatedById: actorId,
          version: 1,
        }));

  const withScopedEntities: WorkspaceState = {
    ...state,
    workspace: normalizedWorkspace,
    memberships: fallbackMemberships,
    users,
    clients: clients.map((client) => ({ ...client, workspaceId: client.workspaceId ?? workspaceId })),
    campaigns: campaigns.map((campaign) => ({ ...campaign, workspaceId: campaign.workspaceId ?? workspaceId })),
    contents: contents.map((content) => ({ ...content, workspaceId: content.workspaceId ?? workspaceId })),
    projects: projects.map((project) => ({ ...project, workspaceId: project.workspaceId ?? workspaceId })),
    projectStages: projectStages.map((stage) => ({ ...stage, workspaceId: stage.workspaceId ?? workspaceId })),
    projectDeliverables: projectDeliverables.map((deliverable) => ({
      ...deliverable,
      workspaceId: deliverable.workspaceId ?? workspaceId,
    })),
    tasks: tasks.map((task) => ({ ...task, workspaceId: task.workspaceId ?? workspaceId })),
    resources: resources.map((resource) => ({ ...resource, workspaceId: resource.workspaceId ?? workspaceId })),
    activities: activities.map((activity) => ({ ...activity, workspaceId: activity.workspaceId ?? workspaceId })),
    notificationReads: notificationReads.map((item) => ({ ...item, workspaceId: item.workspaceId ?? workspaceId })),
  };

  const withCurrentActor = withActorId(withScopedEntities, actorId);
  return {
    ...withCurrentActor,
    workspace: normalizeWorkspace(withCurrentActor.workspace, actorId),
    memberships: withCurrentActor.memberships.map((membership) =>
      normalizeMembership(membership, workspaceId, membership.userId === actorId ? 'admin' : 'editor', actorId),
    ),
    clients: withCurrentActor.clients.map(normalizeClient),
    campaigns: withCurrentActor.campaigns.map(normalizeCampaign),
    contents: withCurrentActor.contents.map(normalizeContent),
    projects: withCurrentActor.projects.map(normalizeProject),
    projectStages: withCurrentActor.projectStages.map(normalizeProjectStage),
    projectDeliverables: withCurrentActor.projectDeliverables.map(normalizeProjectDeliverable),
    tasks: withCurrentActor.tasks.map(normalizeTask),
    resources: withCurrentActor.resources.map(normalizeResource),
    notificationReads: withCurrentActor.notificationReads.map((item) => normalizeNotificationRead(item, workspaceId, actorId)),
    settings: normalizeWorkspaceSettings(
      withCurrentActor.settings,
      withCurrentActor.users.find((user) => user.id === actorId),
    ),
  };
}

export function createLocalStorageWorkspaceRepository(storageKey = WORKSPACE_STORAGE_KEY): WorkspaceRepository {
  const readFallback = () => createBootstrapWorkspaceState();

  return {
    load() {
      if (typeof window === 'undefined') {
        return readFallback();
      }

      const rawState = window.localStorage.getItem(storageKey);
      if (!rawState) {
        return readFallback();
      }

      try {
        return normalizeWorkspaceState(JSON.parse(rawState) as WorkspaceState);
      } catch {
        return readFallback();
      }
    },
    save(state) {
      if (typeof window === 'undefined') return;
      window.localStorage.setItem(storageKey, JSON.stringify(normalizeWorkspaceState(state)));
    },
    reset() {
      const nextState = readFallback();
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(storageKey, JSON.stringify(nextState));
      }
      return nextState;
    },
  };
}
