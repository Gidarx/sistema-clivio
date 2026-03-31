import { SupabaseClient } from '@supabase/supabase-js';
import {
  DEFAULT_WORKSPACE_ID,
  createDefaultWorkspaceSettings,
  normalizeWorkspaceState,
} from '../workspaceRepository';
import { DEFAULT_WORKSPACE_MODE } from '../../utils/workspaceMode';
import {
  Activity,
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
  WorkspaceAccessSummary,
  WorkspaceInvitation,
  Workspace,
  WorkspaceMembership,
  WorkspaceMode,
  WorkspaceSettings,
  WorkspaceState,
} from '../../types';
import {
  ActivityRow,
  CampaignRow,
  ClientRow,
  ContentRow,
  mapActivityRow,
  mapCampaignRow,
  mapClientRow,
  mapContentRow,
  mapNotificationReadRow,
  mapProjectDeliverableRow,
  mapProjectRow,
  mapProjectStageRow,
  mapResourceRow,
  mapSettingsRow,
  mapTaskRow,
  mapUserRow,
  mapWorkspaceMemberRow,
  mapWorkspaceInvitationRow,
  mapWorkspaceRow,
  NotificationReadRow,
  ProjectDeliverableRow,
  ProjectRow,
  ProjectStageRow,
  ResourceRow,
  SettingsRow,
  TaskRow,
  toActivityRow,
  toCampaignRow,
  toClientRow,
  toContentRow,
  toNotificationReadRow,
  toProjectDeliverableRow,
  toProjectRow,
  toProjectStageRow,
  toResourceRow,
  toSettingsRow,
  toTaskRow,
  toUserRow,
  toWorkspaceMemberRow,
  toWorkspaceRow,
  UserRow,
  WorkspaceMemberRow,
  WorkspaceInvitationRow,
  WorkspaceRow,
} from './workspaceMappers';
import { createSupabaseDebugId, logSupabaseDebug, normalizeSupabaseDebugError } from '../../utils/supabaseDebug';
import { isTransientSupabaseTransportFailure } from '../../utils/supabaseErrors';

type QueryResponse<T> = PromiseLike<{
  data: T | null;
  error: { message: string } | null;
}>;

const SUPABASE_RETRY_DELAYS_MS = [300, 1000, 3000, 7000] as const;

type MembershipWithWorkspaceRow = WorkspaceMemberRow & {
  workspace?: WorkspaceRow | null;
};

type MembershipWithUserRow = WorkspaceMemberRow & {
  user?: UserRow | null;
};

type InvitationWithWorkspaceRow = WorkspaceInvitationRow & {
  workspace?: WorkspaceRow | null;
  invited_by_user?: UserRow | null;
};

type WorkspaceAccess = {
  workspace: Workspace;
  membership: WorkspaceMembership;
};

const MEMBERSHIP_WITH_WORKSPACE_SELECT = `
  id,
  workspace_id,
  user_id,
  role,
  joined_at,
  created_at,
  created_by_id,
  updated_at,
  updated_by_id,
  archived_at,
  archived_by_id,
  workspace:workspaces(*)
`;

const MEMBERSHIP_WITH_USER_SELECT = `
  id,
  workspace_id,
  user_id,
  role,
  joined_at,
  created_at,
  created_by_id,
  updated_at,
  updated_by_id,
  archived_at,
  archived_by_id,
  user:users!workspace_members_user_id_fkey(*)
`;

const INVITATION_WITH_WORKSPACE_SELECT = `
  id,
  workspace_id,
  email,
  email_normalized,
  role,
  status,
  invited_at,
  expires_at,
  accepted_at,
  revoked_at,
  invited_by_id,
  accepted_by_id,
  created_at,
  created_by_id,
  updated_at,
  updated_by_id,
  workspace:workspaces(*),
  invited_by_user:users!workspace_invitations_invited_by_id_fkey(*)
`;

async function unwrapList<T>(
  queryFactory: () => QueryResponse<T[]>,
  context: string,
  metadata?: Record<string, unknown>,
) {
  const data = await executeSupabaseQuery(queryFactory, context, metadata);
  return data ?? [];
}

async function unwrapSingle<T>(
  queryFactory: () => QueryResponse<T | null>,
  context: string,
  metadata?: Record<string, unknown>,
) {
  return executeSupabaseQuery(queryFactory, context, metadata);
}

function getSupabaseErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = error.message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return 'Erro desconhecido';
}

function isRetryableSupabaseFetchError(message: string, error?: unknown) {
  return isTransientSupabaseTransportFailure(message, error);
}

function delay(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function executeSupabaseQuery<T>(
  queryFactory: () => QueryResponse<T>,
  context: string,
  metadata: Record<string, unknown> = {},
): Promise<T | null> {
  let lastMessage = 'Erro desconhecido';
  const queryId = createSupabaseDebugId('supabase-query');
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

  for (let attempt = 0; attempt < SUPABASE_RETRY_DELAYS_MS.length; attempt += 1) {
    const retryDelay = SUPABASE_RETRY_DELAYS_MS[attempt];
    if (retryDelay > 0) {
      await delay(retryDelay);
    }

    try {
      const { data, error } = await queryFactory();
      if (!error) {
        if (attempt > 0) {
          const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
          logSupabaseDebug('info', 'supabase-query', 'Query succeeded after retry', {
            queryId,
            context,
            attempt: attempt + 1,
            maxAttempts: SUPABASE_RETRY_DELAYS_MS.length,
            durationMs: Math.round(endedAt - startedAt),
            metadata,
          });
        }
        return data ?? null;
      }

      lastMessage = error.message;
      if (isRetryableSupabaseFetchError(lastMessage, error) && attempt < SUPABASE_RETRY_DELAYS_MS.length - 1) {
        logSupabaseDebug('warn', 'supabase-query', 'Retrying query after transport failure', {
          queryId,
          context,
          attempt: attempt + 1,
          nextAttempt: attempt + 2,
          retryDelayMs: SUPABASE_RETRY_DELAYS_MS[attempt + 1] ?? 0,
          metadata,
          error: normalizeSupabaseDebugError(error),
        });
        continue;
      }

      throw new Error(`Supabase ${context}: ${lastMessage}`);
    } catch (error) {
      lastMessage = getSupabaseErrorMessage(error);
      if (isRetryableSupabaseFetchError(lastMessage, error) && attempt < SUPABASE_RETRY_DELAYS_MS.length - 1) {
        logSupabaseDebug('warn', 'supabase-query', 'Retrying query after thrown transport failure', {
          queryId,
          context,
          attempt: attempt + 1,
          nextAttempt: attempt + 2,
          retryDelayMs: SUPABASE_RETRY_DELAYS_MS[attempt + 1] ?? 0,
          metadata,
          error: normalizeSupabaseDebugError(error),
        });
        continue;
      }

      const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
      logSupabaseDebug('error', 'supabase-query', 'Query failed', {
        queryId,
        context,
        attempt: attempt + 1,
        maxAttempts: SUPABASE_RETRY_DELAYS_MS.length,
        durationMs: Math.round(endedAt - startedAt),
        retryableTransportError: isRetryableSupabaseFetchError(lastMessage),
        metadata,
        error: normalizeSupabaseDebugError(error),
      });

      if (lastMessage.startsWith('Supabase ')) {
        throw new Error(lastMessage);
      }

      throw new Error(`Supabase ${context}: ${lastMessage}`);
    }
  }

  throw new Error(`Supabase ${context}: ${lastMessage}`);
}

async function upsertRows<T extends Record<string, unknown>>(
  client: SupabaseClient,
  table: string,
  rows: T[],
  onConflict = 'id',
) {
  if (!rows.length) return;

  const { error } = await client.from(table).upsert(rows, { onConflict });
  if (error) {
    throw new Error(`Supabase upsert ${table}: ${error.message}`);
  }
}

function takeFirstRelatedRow<TRow>(value: TRow | TRow[] | null | undefined) {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }
  return value ?? null;
}

function fallbackWorkspace(currentUser?: User | null): Workspace {
  const actorId = currentUser?.id ?? 'user-1';
  const workspaceName = currentUser?.name?.trim() ? `${currentUser.name.trim()} Workspace` : 'Clivio Studio';
  const workspaceSlug =
    workspaceName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'workspace';

  return {
    id: DEFAULT_WORKSPACE_ID,
    name: workspaceName,
    slug: workspaceSlug,
    createdById: actorId,
    updatedById: actorId,
  };
}

async function listUserMemberships(client: SupabaseClient, userId: string) {
  const rows = (await unwrapList(
    () =>
      client
      .from('workspace_members')
      .select(MEMBERSHIP_WITH_WORKSPACE_SELECT)
      .eq('user_id', userId)
      .is('archived_at', null)
      .order('joined_at', { ascending: true }),
    'load memberships',
    {
      table: 'workspace_members',
      query: 'list-user-memberships',
      userId,
    },
  )) as Array<WorkspaceMemberRow & { workspace?: WorkspaceRow | WorkspaceRow[] | null }>;

  return rows.map((row) => ({
    ...row,
    workspace: takeFirstRelatedRow(row.workspace),
  })) as MembershipWithWorkspaceRow[];
}

function normalizeEmail(value?: string | null) {
  return value?.trim().toLowerCase() ?? '';
}

export async function listWorkspaceAccessSummaries(
  client: SupabaseClient,
  currentUser: User,
): Promise<WorkspaceAccessSummary[]> {
  const memberships = await listUserMemberships(client, currentUser.id);

  if (!memberships.length) {
    await ensureWorkspaceAccess(client, currentUser);
    return listWorkspaceAccessSummaries(client, currentUser);
  }

  return memberships
    .filter((membership) => membership.workspace)
    .map((membership) => ({
      workspace: mapWorkspaceRow(membership.workspace as WorkspaceRow),
      membership: mapWorkspaceMemberRow(membership),
    }));
}

export async function ensureWorkspaceAccess(
  client: SupabaseClient,
  currentUser: User,
  preferredWorkspaceId?: string,
): Promise<WorkspaceAccess> {
  let memberships = await listUserMemberships(client, currentUser.id);

  if (!memberships.length) {
    const { error } = await client.rpc('bootstrap_workspace', {
      requested_name: `${currentUser.name} Workspace`,
      requested_mode: DEFAULT_WORKSPACE_MODE,
    });
    if (error) {
      throw new Error(`Supabase bootstrap workspace: ${error.message}`);
    }
    memberships = await listUserMemberships(client, currentUser.id);
  }

  const activeMembership =
    memberships.find((membership) => membership.workspace_id === preferredWorkspaceId) ??
    memberships[0];

  if (!activeMembership?.workspace) {
    throw new Error('Nenhum workspace acessível foi encontrado para este usuário.');
  }

  return {
    workspace: mapWorkspaceRow(activeMembership.workspace),
    membership: mapWorkspaceMemberRow(activeMembership),
  };
}

export async function fetchWorkspaceStateFromSupabase(
  client: SupabaseClient,
  workspaceId: string,
  currentUser?: User | null,
  options?: {
    includeNotificationReads?: boolean;
  },
): Promise<WorkspaceState> {
  const includeNotificationReads = options?.includeNotificationReads ?? true;
  const [workspace, memberships, clients, campaigns, contents, projects, projectStages, projectDeliverables, tasks, resources, activities, settings, notificationReads] = await Promise.all([
    unwrapSingle(() => client.from('workspaces').select('*').eq('id', workspaceId).maybeSingle(), 'load workspace', {
      table: 'workspaces',
      workspaceId,
    }),
    unwrapList(
      () =>
        client
        .from('workspace_members')
        .select(MEMBERSHIP_WITH_USER_SELECT)
        .eq('workspace_id', workspaceId)
        .is('archived_at', null)
        .order('joined_at', { ascending: true }),
      'load workspace members',
      {
        table: 'workspace_members',
        workspaceId,
      },
    ),
    unwrapList(
      () => client.from('clients').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
      'load clients',
      {
        table: 'clients',
        workspaceId,
      },
    ),
    unwrapList(
      () => client.from('campaigns').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
      'load campaigns',
      {
        table: 'campaigns',
        workspaceId,
      },
    ),
    unwrapList(
      () => client.from('contents').select('*').eq('workspace_id', workspaceId).order('deadline', { ascending: true }),
      'load contents',
      {
        table: 'contents',
        workspaceId,
      },
    ),
    unwrapList(
      () => client.from('projects').select('*').eq('workspace_id', workspaceId).order('start_date', { ascending: false }),
      'load projects',
      {
        table: 'projects',
        workspaceId,
      },
    ),
    unwrapList(
      () => client.from('project_stages').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: true }),
      'load project stages',
      {
        table: 'project_stages',
        workspaceId,
      },
    ),
    unwrapList(
      () =>
        client.from('project_deliverables').select('*').eq('workspace_id', workspaceId).order('delivery_date', { ascending: true }),
      'load project deliverables',
      {
        table: 'project_deliverables',
        workspaceId,
      },
    ),
    unwrapList(
      () => client.from('tasks').select('*').eq('workspace_id', workspaceId).order('deadline', { ascending: true }),
      'load tasks',
      {
        table: 'tasks',
        workspaceId,
      },
    ),
    unwrapList(
      () => client.from('resources').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
      'load resources',
      {
        table: 'resources',
        workspaceId,
      },
    ),
    unwrapList(
      () => client.from('activities').select('*').eq('workspace_id', workspaceId).order('created_at', { ascending: false }),
      'load activities',
      {
        table: 'activities',
        workspaceId,
      },
    ),
    unwrapSingle(() => client.from('settings').select('*').eq('workspace_id', workspaceId).maybeSingle(), 'load settings', {
      table: 'settings',
      workspaceId,
    }),
    includeNotificationReads && currentUser
      ? unwrapList(
          () =>
            client
            .from('notification_reads')
            .select('*')
            .eq('workspace_id', workspaceId)
            .eq('user_id', currentUser.id)
            .order('updated_at', { ascending: false }),
          'load notification reads',
          {
            table: 'notification_reads',
            workspaceId,
            userId: currentUser.id,
          },
        )
      : Promise.resolve([]),
  ]);

  const mappedMembershipRows = (memberships as Array<WorkspaceMemberRow & { user?: UserRow | UserRow[] | null }>).map((membership) => ({
    ...membership,
    user: takeFirstRelatedRow(membership.user),
  })) as MembershipWithUserRow[];
  const state: WorkspaceState = {
    workspace: workspace ? mapWorkspaceRow(workspace as WorkspaceRow) : fallbackWorkspace(currentUser),
    memberships: mappedMembershipRows.map(mapWorkspaceMemberRow),
    users: mappedMembershipRows.flatMap((membership) => (membership.user ? [mapUserRow(membership.user)] : [])),
    clients: (clients as ClientRow[]).map(mapClientRow),
    campaigns: (campaigns as CampaignRow[]).map(mapCampaignRow),
    contents: (contents as ContentRow[]).map(mapContentRow),
    projects: (projects as ProjectRow[]).map(mapProjectRow),
    projectStages: (projectStages as ProjectStageRow[]).map(mapProjectStageRow),
    projectDeliverables: (projectDeliverables as ProjectDeliverableRow[]).map(mapProjectDeliverableRow),
    tasks: (tasks as TaskRow[]).map(mapTaskRow),
    resources: (resources as ResourceRow[]).map(mapResourceRow),
    activities: (activities as ActivityRow[]).map(mapActivityRow),
    notificationReads: (notificationReads as NotificationReadRow[]).map(mapNotificationReadRow),
    settings: settings ? mapSettingsRow(settings as SettingsRow) : createDefaultWorkspaceSettings(currentUser ?? undefined),
  };

  return normalizeWorkspaceState(state, currentUser?.id);
}

export async function fetchWorkspaceNotificationReads(
  client: SupabaseClient,
  workspaceId: string,
  currentUserId: string,
): Promise<NotificationRead[]> {
  const reads = await unwrapList(
    () =>
      client
        .from('notification_reads')
        .select('*')
        .eq('workspace_id', workspaceId)
        .eq('user_id', currentUserId)
        .order('updated_at', { ascending: false }),
    'load notification reads',
    {
      table: 'notification_reads',
      workspaceId,
      userId: currentUserId,
    },
  );

  return (reads as NotificationReadRow[]).map(mapNotificationReadRow);
}

export async function fetchWorkspaceInvitations(
  client: SupabaseClient,
  workspaceId: string,
): Promise<WorkspaceInvitation[]> {
  const rows = (await unwrapList(
    () =>
      client
      .from('workspace_invitations')
      .select(INVITATION_WITH_WORKSPACE_SELECT)
      .eq('workspace_id', workspaceId)
      .order('invited_at', { ascending: false }),
    'load workspace invitations',
    {
      table: 'workspace_invitations',
      workspaceId,
    },
  )) as Array<WorkspaceInvitationRow & { workspace?: WorkspaceRow | WorkspaceRow[] | null; invited_by_user?: UserRow | UserRow[] | null }>;

  return rows.map((row) =>
    mapWorkspaceInvitationRow({
      ...row,
      workspace: takeFirstRelatedRow(row.workspace),
      invited_by_user: takeFirstRelatedRow(row.invited_by_user),
    }),
  );
}

export async function fetchIncomingWorkspaceInvitations(
  client: SupabaseClient,
  currentUserEmail: string,
): Promise<WorkspaceInvitation[]> {
  const normalizedEmail = normalizeEmail(currentUserEmail);
  if (!normalizedEmail) {
    return [];
  }

  const rows = (await unwrapList(
    () =>
      client
      .from('workspace_invitations')
      .select(INVITATION_WITH_WORKSPACE_SELECT)
      .eq('email_normalized', normalizedEmail)
      .eq('status', 'pending')
      .order('invited_at', { ascending: false }),
    'load incoming invitations',
    {
      table: 'workspace_invitations',
      normalizedEmail,
      status: 'pending',
    },
  )) as Array<WorkspaceInvitationRow & { workspace?: WorkspaceRow | WorkspaceRow[] | null; invited_by_user?: UserRow | UserRow[] | null }>;

  return rows.map((row) =>
    mapWorkspaceInvitationRow({
      ...row,
      workspace: takeFirstRelatedRow(row.workspace),
      invited_by_user: takeFirstRelatedRow(row.invited_by_user),
    }),
  );
}

export async function seedWorkspaceStateToSupabase(
  client: SupabaseClient,
  state: WorkspaceState,
  options?: { workspaceId?: string; updatedById?: string },
) {
  const normalized = normalizeWorkspaceState(state, options?.updatedById);
  const workspaceId = options?.workspaceId ?? normalized.workspace?.id ?? DEFAULT_WORKSPACE_ID;
  const workspace = normalized.workspace ?? fallbackWorkspace(null);
  const memberships =
    normalized.memberships.length > 0
      ? normalized.memberships
      : normalized.users.map((user, index) => ({
          id: `membership-${user.id}`,
          workspaceId,
          userId: user.id,
          role: index === 0 ? 'admin' : 'editor',
          joinedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          createdById: options?.updatedById ?? normalized.users[0]?.id ?? undefined,
          updatedById: options?.updatedById ?? normalized.users[0]?.id ?? undefined,
        }));

  await upsertRows(client, 'users', normalized.users.map(toUserRow));
  await upsertRows(client, 'workspaces', [toWorkspaceRow({ ...workspace, id: workspaceId })]);
  await upsertRows(
    client,
    'workspace_members',
    memberships.map((membership) => toWorkspaceMemberRow({ ...membership, workspaceId })),
  );
  await upsertRows(client, 'clients', normalized.clients.map((item) => toClientRow({ ...item, workspaceId })));
  await upsertRows(client, 'campaigns', normalized.campaigns.map((item) => toCampaignRow({ ...item, workspaceId })));
  await upsertRows(client, 'contents', normalized.contents.map((item) => toContentRow({ ...item, workspaceId })));
  await upsertRows(client, 'projects', normalized.projects.map((item) => toProjectRow({ ...item, workspaceId })));
  await upsertRows(client, 'project_stages', normalized.projectStages.map((item) => toProjectStageRow({ ...item, workspaceId })));
  await upsertRows(
    client,
    'project_deliverables',
    normalized.projectDeliverables.map((item) => toProjectDeliverableRow({ ...item, workspaceId })),
  );
  await upsertRows(client, 'tasks', normalized.tasks.map((item) => toTaskRow({ ...item, workspaceId })));
  await upsertRows(client, 'resources', normalized.resources.map((item) => toResourceRow({ ...item, workspaceId })));
  await upsertRows(client, 'activities', normalized.activities.map((item) => toActivityRow({ ...item, workspaceId })));
  await upsertRows(
    client,
    'notification_reads',
    normalized.notificationReads.map((item) => toNotificationReadRow({ ...item, workspaceId })),
    'workspace_id,user_id,notification_key',
  );
  await upsertRows(client, 'settings', [toSettingsRow(normalized.settings, workspaceId, options?.updatedById)], 'workspace_id');
}

async function persistActivity(client: SupabaseClient, activity?: Activity) {
  if (!activity) return;
  await upsertRows(client, 'activities', [toActivityRow(activity)]);
}

export async function persistClientMutation(client: SupabaseClient, entity: Client, activity?: Activity) {
  await upsertRows(client, 'clients', [toClientRow(entity)]);
  await persistActivity(client, activity);
}

export async function persistCampaignMutation(client: SupabaseClient, entity: Campaign, activity?: Activity) {
  await upsertRows(client, 'campaigns', [toCampaignRow(entity)]);
  await persistActivity(client, activity);
}

export async function persistContentMutation(client: SupabaseClient, entity: Content, activity?: Activity) {
  await upsertRows(client, 'contents', [toContentRow(entity)]);
  await persistActivity(client, activity);
}

export async function persistProjectMutation(client: SupabaseClient, entity: Project, activity?: Activity) {
  await upsertRows(client, 'projects', [toProjectRow(entity)]);
  await persistActivity(client, activity);
}

export async function persistProjectStageMutation(client: SupabaseClient, entity: ProjectStage, activity?: Activity) {
  await upsertRows(client, 'project_stages', [toProjectStageRow(entity)]);
  await persistActivity(client, activity);
}

export async function persistProjectDeliverableMutation(
  client: SupabaseClient,
  entity: ProjectDeliverable,
  activity?: Activity,
) {
  await upsertRows(client, 'project_deliverables', [toProjectDeliverableRow(entity)]);
  await persistActivity(client, activity);
}

export async function persistTaskMutation(client: SupabaseClient, entity: Task, activity?: Activity) {
  await upsertRows(client, 'tasks', [toTaskRow(entity)]);
  await persistActivity(client, activity);
}

export async function persistResourceMutation(client: SupabaseClient, entity: Resource, activity?: Activity) {
  await upsertRows(client, 'resources', [toResourceRow(entity)]);
  await persistActivity(client, activity);
}

export async function persistSettingsMutation(
  client: SupabaseClient,
  workspaceId: string,
  settings: WorkspaceSettings,
  updatedById?: string | null,
  activity?: Activity,
) {
  await upsertRows(client, 'settings', [toSettingsRow(settings, workspaceId, updatedById)], 'workspace_id');
  await persistActivity(client, activity);
}

export async function persistNotificationReads(client: SupabaseClient, items: NotificationRead[]) {
  await upsertRows(client, 'notification_reads', items.map(toNotificationReadRow), 'workspace_id,user_id,notification_key');
}

export async function createWorkspaceRemote(client: SupabaseClient, name: string, mode: WorkspaceMode) {
  const { data, error } = await client.rpc('create_workspace', {
    requested_name: name,
    requested_mode: mode,
  });

  if (error) {
    throw new Error(`Supabase create workspace: ${error.message}`);
  }

  const nextWorkspaceId = Array.isArray(data) ? data[0]?.workspace_id : undefined;
  if (!nextWorkspaceId) {
    throw new Error('Supabase create workspace: workspace não retornado.');
  }

  return nextWorkspaceId as string;
}

export async function updateWorkspaceRemote(client: SupabaseClient, workspaceId: string, name: string) {
  const { data, error } = await client.rpc('update_workspace', {
    target_workspace_id: workspaceId,
    requested_name: name,
  });

  if (error) {
    throw new Error(`Supabase update workspace: ${error.message}`);
  }

  const updatedWorkspaceId = Array.isArray(data) ? data[0]?.workspace_id : undefined;
  if (!updatedWorkspaceId) {
    throw new Error('Supabase update workspace: workspace nao retornado.');
  }

  return updatedWorkspaceId as string;
}

export async function deleteWorkspaceRemote(client: SupabaseClient, workspaceId: string) {
  const { data, error } = await client.rpc('delete_workspace', {
    target_workspace_id: workspaceId,
  });

  if (error) {
    throw new Error(`Supabase delete workspace: ${error.message}`);
  }

  const deletedWorkspaceId = Array.isArray(data) ? data[0]?.workspace_id : undefined;
  if (!deletedWorkspaceId) {
    throw new Error('Supabase delete workspace: workspace nao retornado.');
  }

  return deletedWorkspaceId as string;
}

export async function createWorkspaceInvitationRemote(
  client: SupabaseClient,
  workspaceId: string,
  email: string,
  role: WorkspaceMembership['role'],
) {
  const { data, error } = await client.rpc('create_workspace_invitation', {
    target_workspace_id: workspaceId,
    invited_email: email,
    requested_role: role,
  });

  if (error) {
    throw new Error(`Supabase create workspace invitation: ${error.message}`);
  }

  const invitationId = Array.isArray(data) ? data[0]?.invitation_id : undefined;
  if (!invitationId) {
    throw new Error('Supabase create workspace invitation: convite não retornado.');
  }

  return invitationId as string;
}

export async function acceptWorkspaceInvitationRemote(client: SupabaseClient, invitationId: string) {
  const { data, error } = await client.rpc('accept_workspace_invitation', {
    target_invitation_id: invitationId,
  });

  if (error) {
    throw new Error(`Supabase accept workspace invitation: ${error.message}`);
  }

  const workspaceId = Array.isArray(data) ? data[0]?.workspace_id : undefined;
  if (!workspaceId) {
    throw new Error('Supabase accept workspace invitation: workspace não retornado.');
  }

  return workspaceId as string;
}

export async function revokeWorkspaceInvitationRemote(client: SupabaseClient, invitationId: string) {
  const { data, error } = await client.rpc('revoke_workspace_invitation', {
    target_invitation_id: invitationId,
  });

  if (error) {
    throw new Error(`Supabase revoke workspace invitation: ${error.message}`);
  }

  const workspaceId = Array.isArray(data) ? data[0]?.workspace_id : undefined;
  if (!workspaceId) {
    throw new Error('Supabase revoke workspace invitation: workspace não retornado.');
  }

  return workspaceId as string;
}

export async function updateWorkspaceMemberRoleRemote(
  client: SupabaseClient,
  membershipId: string,
  role: WorkspaceMembership['role'],
) {
  const { data, error } = await client.rpc('update_workspace_member_role', {
    target_membership_id: membershipId,
    next_role: role,
  });

  if (error) {
    throw new Error(`Supabase update workspace member role: ${error.message}`);
  }

  const workspaceId = Array.isArray(data) ? data[0]?.workspace_id : undefined;
  if (!workspaceId) {
    throw new Error('Supabase update workspace member role: workspace não retornado.');
  }

  return workspaceId as string;
}

export async function archiveWorkspaceMemberRemote(client: SupabaseClient, membershipId: string) {
  const { data, error } = await client.rpc('archive_workspace_member', {
    target_membership_id: membershipId,
  });

  if (error) {
    throw new Error(`Supabase archive workspace member: ${error.message}`);
  }

  const workspaceId = Array.isArray(data) ? data[0]?.workspace_id : undefined;
  if (!workspaceId) {
    throw new Error('Supabase archive workspace member: workspace não retornado.');
  }

  return workspaceId as string;
}
