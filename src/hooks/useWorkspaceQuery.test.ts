import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mockWorkspace } from '../mockData';
import {
  buildRemoteWorkspaceQueryOptions,
  fetchRemoteWorkspaceSnapshot,
  getRemoteWorkspaceQueryKey,
  REMOTE_WORKSPACE_QUERY_KEY,
} from './useWorkspaceQuery';
import { User, WorkspaceAccessSummary, WorkspaceInvitation } from '../types';
import { getSupabaseBrowserClient } from '../lib/supabase';
import {
  ensureWorkspaceAccess,
  fetchIncomingWorkspaceInvitations,
  fetchWorkspaceInvitations,
  fetchWorkspaceStateFromSupabase,
  listWorkspaceAccessSummaries,
} from '../data/supabase/workspaceService';

vi.mock('../lib/supabase', () => ({
  getSupabaseBrowserClient: vi.fn(),
}));

vi.mock('../data/supabase/workspaceService', () => ({
  ensureWorkspaceAccess: vi.fn(),
  fetchIncomingWorkspaceInvitations: vi.fn(),
  fetchWorkspaceInvitations: vi.fn(),
  fetchWorkspaceStateFromSupabase: vi.fn(),
  listWorkspaceAccessSummaries: vi.fn(),
}));

const currentUser: User = {
  id: 'user-1',
  name: 'Thayla Coutinho',
  email: 'thayla@clivio.com',
  role: 'Social Media',
};

const incomingInvitations: WorkspaceInvitation[] = [
  {
    id: 'invite-1',
    workspaceId: 'workspace-1',
    email: currentUser.email,
    role: 'editor',
    status: 'pending',
    invitedAt: '2026-03-25T10:00:00.000Z',
  },
];

const workspaceInvitations: WorkspaceInvitation[] = [
  {
    id: 'workspace-invite-1',
    workspaceId: 'workspace-2',
    email: 'novo@cliente.com',
    role: 'viewer',
    status: 'pending',
    invitedAt: '2026-03-25T11:00:00.000Z',
  },
];

function createAccessSummary(
  workspaceId: string,
  role: WorkspaceAccessSummary['membership']['role'],
): WorkspaceAccessSummary {
  return {
    workspace: {
      id: workspaceId,
      name: `Workspace ${workspaceId}`,
      slug: workspaceId,
    },
    membership: {
      id: `membership-${workspaceId}`,
      workspaceId,
      userId: currentUser.id,
      role,
      joinedAt: '2026-03-25T09:00:00.000Z',
    },
  };
}

describe('useWorkspaceQuery', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(getSupabaseBrowserClient).mockReturnValue({} as never);
    vi.mocked(fetchWorkspaceStateFromSupabase).mockResolvedValue(mockWorkspace);
    vi.mocked(fetchIncomingWorkspaceInvitations).mockResolvedValue(incomingInvitations);
    vi.mocked(fetchWorkspaceInvitations).mockResolvedValue(workspaceInvitations);
  });

  it('monta a query key com fallback auto quando nao existe workspace preferido', () => {
    expect(getRemoteWorkspaceQueryKey('user-1')).toEqual([REMOTE_WORKSPACE_QUERY_KEY, 'user-1', 'auto']);
    expect(buildRemoteWorkspaceQueryOptions(undefined, currentUser).queryKey).toEqual([
      REMOTE_WORKSPACE_QUERY_KEY,
      currentUser.id,
      'auto',
    ]);
  });

  it('prioriza o workspace preferido quando o usuario tem acesso', async () => {
    const firstAccess = createAccessSummary('workspace-1', 'manager');
    const preferredAccess = createAccessSummary('workspace-2', 'admin');
    vi.mocked(listWorkspaceAccessSummaries).mockResolvedValue([firstAccess, preferredAccess]);

    const snapshot = await fetchRemoteWorkspaceSnapshot('workspace-2', currentUser);

    expect(snapshot.activeWorkspaceId).toBe('workspace-2');
    expect(snapshot.workspaceAccess).toEqual([firstAccess, preferredAccess]);
    expect(fetchWorkspaceStateFromSupabase).toHaveBeenCalledWith(expect.anything(), 'workspace-2', currentUser);
    expect(fetchWorkspaceInvitations).toHaveBeenCalledWith(expect.anything(), 'workspace-2');
    expect(ensureWorkspaceAccess).not.toHaveBeenCalled();
  });

  it('faz fallback para ensureWorkspaceAccess quando a lista inicial vem vazia', async () => {
    const ensuredAccess = createAccessSummary('workspace-bootstrap', 'admin');
    vi.mocked(listWorkspaceAccessSummaries).mockResolvedValue([]);
    vi.mocked(ensureWorkspaceAccess).mockResolvedValue(ensuredAccess);

    const snapshot = await fetchRemoteWorkspaceSnapshot(undefined, currentUser);

    expect(ensureWorkspaceAccess).toHaveBeenCalledWith(expect.anything(), currentUser, undefined);
    expect(snapshot.activeWorkspaceId).toBe('workspace-bootstrap');
    expect(fetchWorkspaceStateFromSupabase).toHaveBeenCalledWith(expect.anything(), 'workspace-bootstrap', currentUser);
  });

  it('nao busca convites do workspace quando o papel nao pode gerenciar', async () => {
    const editorAccess = createAccessSummary('workspace-3', 'editor');
    vi.mocked(listWorkspaceAccessSummaries).mockResolvedValue([editorAccess]);

    const snapshot = await fetchRemoteWorkspaceSnapshot(undefined, currentUser);

    expect(fetchWorkspaceInvitations).not.toHaveBeenCalled();
    expect(snapshot.workspaceInvitations).toEqual([]);
    expect(snapshot.incomingInvitations).toEqual(incomingInvitations);
  });
});
