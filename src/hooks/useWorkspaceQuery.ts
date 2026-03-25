import { useQuery } from '@tanstack/react-query';
import {
  ensureWorkspaceAccess,
  fetchIncomingWorkspaceInvitations,
  fetchWorkspaceInvitations,
  fetchWorkspaceStateFromSupabase,
  listWorkspaceAccessSummaries,
} from '../data/supabase/workspaceService';
import { getSupabaseBrowserClient } from '../lib/supabase';
import { User, WorkspaceAccessSummary, WorkspaceInvitation, WorkspaceState } from '../types';

export const REMOTE_WORKSPACE_QUERY_KEY = 'remote-workspace';

export type RemoteWorkspaceSnapshot = {
  activeWorkspaceId: string;
  workspaceAccess: WorkspaceAccessSummary[];
  workspaceState: WorkspaceState;
  incomingInvitations: WorkspaceInvitation[];
  workspaceInvitations: WorkspaceInvitation[];
};

export function getRemoteWorkspaceQueryKey(currentUserId: string, preferredWorkspaceId?: string) {
  return [REMOTE_WORKSPACE_QUERY_KEY, currentUserId, preferredWorkspaceId ?? 'auto'] as const;
}

export async function fetchRemoteWorkspaceSnapshot(
  preferredWorkspaceId: string | undefined,
  currentUser: User,
): Promise<RemoteWorkspaceSnapshot> {
  const client = getSupabaseBrowserClient();
  const workspaceAccess = await listWorkspaceAccessSummaries(client, currentUser);
  const activeAccess =
    workspaceAccess.find((item) => item.workspace.id === preferredWorkspaceId) ??
    workspaceAccess[0] ??
    (await ensureWorkspaceAccess(client, currentUser, preferredWorkspaceId));

  const [workspaceState, incomingInvitations, workspaceInvitations] = await Promise.all([
    fetchWorkspaceStateFromSupabase(client, activeAccess.workspace.id, currentUser),
    fetchIncomingWorkspaceInvitations(client, currentUser.email),
    ['admin', 'manager'].includes(activeAccess.membership.role)
      ? fetchWorkspaceInvitations(client, activeAccess.workspace.id)
      : Promise.resolve([]),
  ]);

  return {
    activeWorkspaceId: activeAccess.workspace.id,
    workspaceAccess,
    workspaceState,
    incomingInvitations,
    workspaceInvitations,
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

export function useRemoteWorkspaceQuery(
  preferredWorkspaceId: string | undefined,
  currentUser: User | null,
  enabled: boolean,
) {
  return useQuery({
    queryKey: currentUser
      ? getRemoteWorkspaceQueryKey(currentUser.id, preferredWorkspaceId)
      : [REMOTE_WORKSPACE_QUERY_KEY, 'anonymous', 'auto'],
    queryFn: async () => {
      if (!currentUser) {
        return null;
      }
      return fetchRemoteWorkspaceSnapshot(preferredWorkspaceId, currentUser);
    },
    enabled: enabled && Boolean(currentUser),
  });
}
