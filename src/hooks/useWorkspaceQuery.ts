import { QueryClient, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import {
  ensureWorkspaceAccess,
  fetchIncomingWorkspaceInvitations,
  fetchWorkspaceInvitations,
  fetchWorkspaceNotificationReads,
  fetchWorkspaceStateFromSupabase,
  listWorkspaceAccessSummaries,
} from '../data/supabase/workspaceService';
import { getSupabaseBrowserClient } from '../lib/supabase';
import { NotificationRead, User, WorkspaceAccessSummary, WorkspaceInvitation, WorkspaceState } from '../types';

export const REMOTE_WORKSPACE_QUERY_KEY = 'remote-workspace';

export const remoteWorkspaceQueryKeys = {
  all: [REMOTE_WORKSPACE_QUERY_KEY] as const,
  snapshot: (currentUserId: string, preferredWorkspaceId?: string) =>
    [...remoteWorkspaceQueryKeys.all, 'snapshot', currentUserId, preferredWorkspaceId ?? 'auto'] as const,
  access: (currentUserId: string, preferredWorkspaceId?: string) =>
    [...remoteWorkspaceQueryKeys.all, 'access', currentUserId, preferredWorkspaceId ?? 'auto'] as const,
  state: (workspaceId: string) => [...remoteWorkspaceQueryKeys.all, 'state', workspaceId] as const,
  incomingInvitations: (currentUserEmail: string) =>
    [...remoteWorkspaceQueryKeys.all, 'incoming-invitations', currentUserEmail.trim().toLowerCase()] as const,
  workspaceInvitations: (workspaceId: string) => [...remoteWorkspaceQueryKeys.all, 'workspace-invitations', workspaceId] as const,
  notificationReads: (workspaceId: string, currentUserId: string) =>
    [...remoteWorkspaceQueryKeys.all, 'notification-reads', workspaceId, currentUserId] as const,
};

export type ResolvedWorkspaceAccess = {
  activeWorkspaceId: string;
  activeAccess: WorkspaceAccessSummary;
  workspaceAccess: WorkspaceAccessSummary[];
};

export type RemoteWorkspaceSnapshot = {
  activeWorkspaceId: string;
  workspaceAccess: WorkspaceAccessSummary[];
  workspaceState: WorkspaceState;
  incomingInvitations: WorkspaceInvitation[];
  workspaceInvitations: WorkspaceInvitation[];
};

function canManageWorkspaceInvitations(role: WorkspaceAccessSummary['membership']['role']) {
  return role === 'admin' || role === 'manager';
}

function stripNotificationReads(workspaceState: WorkspaceState): WorkspaceState {
  return {
    ...workspaceState,
    notificationReads: [],
  };
}

export function mergeRemoteWorkspaceState(
  workspaceState: WorkspaceState,
  notificationReads: NotificationRead[],
): WorkspaceState {
  return {
    ...workspaceState,
    notificationReads,
  };
}

export function getRemoteWorkspaceQueryKey(currentUserId: string, preferredWorkspaceId?: string) {
  return remoteWorkspaceQueryKeys.snapshot(currentUserId, preferredWorkspaceId);
}

export function getRemoteWorkspaceAccessQueryKey(currentUserId: string, preferredWorkspaceId?: string) {
  return remoteWorkspaceQueryKeys.access(currentUserId, preferredWorkspaceId);
}

export function getWorkspaceStateQueryKey(workspaceId: string) {
  return remoteWorkspaceQueryKeys.state(workspaceId);
}

export function getIncomingWorkspaceInvitationsQueryKey(currentUserEmail: string) {
  return remoteWorkspaceQueryKeys.incomingInvitations(currentUserEmail);
}

export function getWorkspaceInvitationsQueryKey(workspaceId: string) {
  return remoteWorkspaceQueryKeys.workspaceInvitations(workspaceId);
}

export function getWorkspaceNotificationReadsQueryKey(workspaceId: string, currentUserId: string) {
  return remoteWorkspaceQueryKeys.notificationReads(workspaceId, currentUserId);
}

export async function fetchResolvedWorkspaceAccess(
  preferredWorkspaceId: string | undefined,
  currentUser: User,
): Promise<ResolvedWorkspaceAccess> {
  const client = getSupabaseBrowserClient();
  const workspaceAccess = await listWorkspaceAccessSummaries(client, currentUser);
  const activeAccess =
    workspaceAccess.find((item) => item.workspace.id === preferredWorkspaceId) ??
    workspaceAccess[0] ??
    (await ensureWorkspaceAccess(client, currentUser, preferredWorkspaceId));

  return {
    activeWorkspaceId: activeAccess.workspace.id,
    activeAccess,
    workspaceAccess,
  };
}

export async function fetchRemoteWorkspaceSnapshot(
  preferredWorkspaceId: string | undefined,
  currentUser: User,
): Promise<RemoteWorkspaceSnapshot> {
  const client = getSupabaseBrowserClient();
  const resolvedAccess = await fetchResolvedWorkspaceAccess(preferredWorkspaceId, currentUser);
  const [workspaceState, incomingInvitations, workspaceInvitations, notificationReads] = await Promise.all([
    fetchWorkspaceStateFromSupabase(client, resolvedAccess.activeWorkspaceId, currentUser, {
      includeNotificationReads: false,
    }),
    fetchIncomingWorkspaceInvitations(client, currentUser.email),
    canManageWorkspaceInvitations(resolvedAccess.activeAccess.membership.role)
      ? fetchWorkspaceInvitations(client, resolvedAccess.activeWorkspaceId)
      : Promise.resolve([]),
    fetchWorkspaceNotificationReads(client, resolvedAccess.activeWorkspaceId, currentUser.id),
  ]);

  return {
    activeWorkspaceId: resolvedAccess.activeWorkspaceId,
    workspaceAccess: resolvedAccess.workspaceAccess,
    workspaceState: mergeRemoteWorkspaceState(workspaceState, notificationReads),
    incomingInvitations,
    workspaceInvitations,
  };
}

export function buildWorkspaceAccessQueryOptions(
  preferredWorkspaceId: string | undefined,
  currentUser: User,
) {
  return {
    queryKey: getRemoteWorkspaceAccessQueryKey(currentUser.id, preferredWorkspaceId),
    queryFn: () => fetchResolvedWorkspaceAccess(preferredWorkspaceId, currentUser),
  };
}

export function buildWorkspaceStateQueryOptions(workspaceId: string, currentUser: User) {
  return {
    queryKey: getWorkspaceStateQueryKey(workspaceId),
    queryFn: () =>
      fetchWorkspaceStateFromSupabase(getSupabaseBrowserClient(), workspaceId, currentUser, {
        includeNotificationReads: false,
      }),
  };
}

export function buildIncomingWorkspaceInvitationsQueryOptions(currentUser: User) {
  return {
    queryKey: getIncomingWorkspaceInvitationsQueryKey(currentUser.email),
    queryFn: () => fetchIncomingWorkspaceInvitations(getSupabaseBrowserClient(), currentUser.email),
  };
}

export function buildWorkspaceInvitationsQueryOptions(workspaceId: string) {
  return {
    queryKey: getWorkspaceInvitationsQueryKey(workspaceId),
    queryFn: () => fetchWorkspaceInvitations(getSupabaseBrowserClient(), workspaceId),
  };
}

export function buildWorkspaceNotificationReadsQueryOptions(workspaceId: string, currentUser: User) {
  return {
    queryKey: getWorkspaceNotificationReadsQueryKey(workspaceId, currentUser.id),
    queryFn: () => fetchWorkspaceNotificationReads(getSupabaseBrowserClient(), workspaceId, currentUser.id),
  };
}

export function buildRemoteWorkspaceQueryOptions(
  preferredWorkspaceId: string | undefined,
  currentUser: User,
) {
  return {
    queryKey: getRemoteWorkspaceQueryKey(currentUser.id, preferredWorkspaceId),
    queryFn: () => fetchRemoteWorkspaceSnapshot(preferredWorkspaceId, currentUser),
  };
}

export async function fetchRemoteWorkspaceSnapshotWithCache(
  queryClient: QueryClient,
  preferredWorkspaceId: string | undefined,
  currentUser: User,
): Promise<RemoteWorkspaceSnapshot> {
  const resolvedAccess = await queryClient.fetchQuery({
    ...buildWorkspaceAccessQueryOptions(preferredWorkspaceId, currentUser),
    staleTime: 0,
  });

  const [workspaceState, incomingInvitations, workspaceInvitations, notificationReads] = await Promise.all([
    queryClient.fetchQuery({
      ...buildWorkspaceStateQueryOptions(resolvedAccess.activeWorkspaceId, currentUser),
      staleTime: 0,
    }),
    queryClient.fetchQuery({
      ...buildIncomingWorkspaceInvitationsQueryOptions(currentUser),
      staleTime: 0,
    }),
    canManageWorkspaceInvitations(resolvedAccess.activeAccess.membership.role)
      ? queryClient.fetchQuery({
          ...buildWorkspaceInvitationsQueryOptions(resolvedAccess.activeWorkspaceId),
          staleTime: 0,
        })
      : Promise.resolve([]),
    queryClient.fetchQuery({
      ...buildWorkspaceNotificationReadsQueryOptions(resolvedAccess.activeWorkspaceId, currentUser),
      staleTime: 0,
    }),
  ]);

  const snapshot: RemoteWorkspaceSnapshot = {
    activeWorkspaceId: resolvedAccess.activeWorkspaceId,
    workspaceAccess: resolvedAccess.workspaceAccess,
    workspaceState: mergeRemoteWorkspaceState(workspaceState, notificationReads),
    incomingInvitations,
    workspaceInvitations,
  };

  hydrateRemoteWorkspaceSnapshot(queryClient, currentUser, snapshot, preferredWorkspaceId);
  return snapshot;
}

export function hydrateRemoteWorkspaceSnapshot(
  queryClient: QueryClient,
  currentUser: User,
  snapshot: RemoteWorkspaceSnapshot,
  preferredWorkspaceId?: string,
) {
  const activeAccess =
    snapshot.workspaceAccess.find((item) => item.workspace.id === snapshot.activeWorkspaceId) ??
    snapshot.workspaceAccess[0];

  if (activeAccess) {
    queryClient.setQueryData<ResolvedWorkspaceAccess>(
      getRemoteWorkspaceAccessQueryKey(currentUser.id, preferredWorkspaceId ?? snapshot.activeWorkspaceId),
      {
        activeWorkspaceId: snapshot.activeWorkspaceId,
        activeAccess,
        workspaceAccess: snapshot.workspaceAccess,
      },
    );
  }

  queryClient.setQueryData(getWorkspaceStateQueryKey(snapshot.activeWorkspaceId), stripNotificationReads(snapshot.workspaceState));
  queryClient.setQueryData(
    getIncomingWorkspaceInvitationsQueryKey(currentUser.email),
    snapshot.incomingInvitations,
  );
  queryClient.setQueryData(
    getWorkspaceInvitationsQueryKey(snapshot.activeWorkspaceId),
    snapshot.workspaceInvitations,
  );
  queryClient.setQueryData(
    getWorkspaceNotificationReadsQueryKey(snapshot.activeWorkspaceId, currentUser.id),
    snapshot.workspaceState.notificationReads,
  );
  queryClient.setQueryData(
    getRemoteWorkspaceQueryKey(currentUser.id, preferredWorkspaceId ?? snapshot.activeWorkspaceId),
    snapshot,
  );
}

export function useRemoteWorkspaceQuery(
  preferredWorkspaceId: string | undefined,
  currentUser: User | null,
  enabled: boolean,
) {
  const accessQuery = useQuery({
    queryKey: currentUser
      ? getRemoteWorkspaceAccessQueryKey(currentUser.id, preferredWorkspaceId)
      : getRemoteWorkspaceAccessQueryKey('anonymous'),
    queryFn: async () => {
      if (!currentUser) {
        return null;
      }
      return fetchResolvedWorkspaceAccess(preferredWorkspaceId, currentUser);
    },
    enabled: enabled && Boolean(currentUser),
  });

  const activeWorkspaceId = accessQuery.data?.activeWorkspaceId;
  const canManageInvitations = accessQuery.data ? canManageWorkspaceInvitations(accessQuery.data.activeAccess.membership.role) : false;

  const workspaceStateQuery = useQuery({
    queryKey: currentUser && activeWorkspaceId ? getWorkspaceStateQueryKey(activeWorkspaceId) : getWorkspaceStateQueryKey('pending'),
    queryFn: async () => {
      if (!currentUser || !activeWorkspaceId) {
        return null;
      }
      return fetchWorkspaceStateFromSupabase(getSupabaseBrowserClient(), activeWorkspaceId, currentUser, {
        includeNotificationReads: false,
      });
    },
    enabled: enabled && Boolean(currentUser) && Boolean(activeWorkspaceId),
  });

  const incomingInvitationsQuery = useQuery({
    queryKey: currentUser
      ? getIncomingWorkspaceInvitationsQueryKey(currentUser.email)
      : getIncomingWorkspaceInvitationsQueryKey('anonymous@invalid.local'),
    queryFn: async () => {
      if (!currentUser) {
        return [];
      }
      return fetchIncomingWorkspaceInvitations(getSupabaseBrowserClient(), currentUser.email);
    },
    enabled: enabled && Boolean(currentUser),
  });

  const workspaceInvitationsQuery = useQuery({
    queryKey: activeWorkspaceId ? getWorkspaceInvitationsQueryKey(activeWorkspaceId) : getWorkspaceInvitationsQueryKey('pending'),
    queryFn: async () => {
      if (!activeWorkspaceId) {
        return [];
      }
      return fetchWorkspaceInvitations(getSupabaseBrowserClient(), activeWorkspaceId);
    },
    enabled: enabled && Boolean(activeWorkspaceId) && canManageInvitations,
  });

  const notificationReadsQuery = useQuery({
    queryKey:
      currentUser && activeWorkspaceId
        ? getWorkspaceNotificationReadsQueryKey(activeWorkspaceId, currentUser.id)
        : getWorkspaceNotificationReadsQueryKey('pending', 'anonymous'),
    queryFn: async () => {
      if (!currentUser || !activeWorkspaceId) {
        return [];
      }
      return fetchWorkspaceNotificationReads(getSupabaseBrowserClient(), activeWorkspaceId, currentUser.id);
    },
    enabled: enabled && Boolean(currentUser) && Boolean(activeWorkspaceId),
  });

  const data = useMemo(() => {
    if (!accessQuery.data || !workspaceStateQuery.data || !currentUser) {
      return null;
    }

    return {
      activeWorkspaceId: accessQuery.data.activeWorkspaceId,
      workspaceAccess: accessQuery.data.workspaceAccess,
      workspaceState: mergeRemoteWorkspaceState(workspaceStateQuery.data, notificationReadsQuery.data ?? []),
      incomingInvitations: incomingInvitationsQuery.data ?? [],
      workspaceInvitations: canManageInvitations ? workspaceInvitationsQuery.data ?? [] : [],
    } satisfies RemoteWorkspaceSnapshot;
  }, [
    accessQuery.data,
    canManageInvitations,
    currentUser,
    incomingInvitationsQuery.data,
    notificationReadsQuery.data,
    workspaceInvitationsQuery.data,
    workspaceStateQuery.data,
  ]);

  return {
    data,
    error:
      accessQuery.error ??
      workspaceStateQuery.error ??
      incomingInvitationsQuery.error ??
      workspaceInvitationsQuery.error ??
      notificationReadsQuery.error ??
      null,
    isLoading:
      accessQuery.isLoading ||
      workspaceStateQuery.isLoading ||
      incomingInvitationsQuery.isLoading ||
      workspaceInvitationsQuery.isLoading ||
      notificationReadsQuery.isLoading,
  };
}
