import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { mockWorkspace } from '../mockData';
import {
  createClientMutationOptions,
  createContentMutationOptions,
  createTaskMutationOptions,
} from './useEntitiesMutation';
import { getSupabaseBrowserClient } from '../lib/supabase';
import {
  persistClientMutation,
  persistContentMutation,
  persistTaskMutation,
} from '../data/supabase/workspaceService';
import { REMOTE_WORKSPACE_QUERY_KEY } from './useWorkspaceQuery';

vi.mock('../lib/supabase', () => ({
  getSupabaseBrowserClient: vi.fn(),
}));

vi.mock('../data/supabase/workspaceService', () => ({
  persistClientMutation: vi.fn(),
  persistContentMutation: vi.fn(),
  persistTaskMutation: vi.fn(),
}));

describe('useEntitiesMutation', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.resetAllMocks();
    queryClient = new QueryClient();
    vi.mocked(getSupabaseBrowserClient).mockReturnValue({} as never);
    vi.mocked(persistClientMutation).mockResolvedValue(undefined);
    vi.mocked(persistContentMutation).mockResolvedValue(undefined);
    vi.mocked(persistTaskMutation).mockResolvedValue(undefined);
  });

  it('persiste clientes e invalida o cache remoto do workspace', async () => {
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    const options = createClientMutationOptions(queryClient);
    const client = mockWorkspace.clients[0]!;
    const activity = mockWorkspace.activities[0]!;

    await options.mutationFn({ entity: client, activity });
    await options.onSuccess?.();

    expect(persistClientMutation).toHaveBeenCalledWith(expect.anything(), client, activity);
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [REMOTE_WORKSPACE_QUERY_KEY] });
  });

  it('persiste conteudo e tarefa vinculada antes de invalidar o cache', async () => {
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    const options = createContentMutationOptions(queryClient);
    const content = mockWorkspace.contents[0]!;
    const activity = mockWorkspace.activities[0]!;
    const relatedTask = mockWorkspace.tasks[0]!;

    await options.mutationFn({ entity: content, activity, relatedTask });
    await options.onSuccess?.();

    expect(persistContentMutation).toHaveBeenCalledWith(expect.anything(), content, activity);
    expect(persistTaskMutation).toHaveBeenCalledWith(expect.anything(), relatedTask);
    expect(vi.mocked(persistContentMutation).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(persistTaskMutation).mock.invocationCallOrder[0]!,
    );
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [REMOTE_WORKSPACE_QUERY_KEY] });
  });

  it('persiste tarefas sem atividade opcional e invalida o cache remoto', async () => {
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    const options = createTaskMutationOptions(queryClient);
    const task = mockWorkspace.tasks[1]!;

    await options.mutationFn({ entity: task });
    await options.onSuccess?.();

    expect(persistTaskMutation).toHaveBeenCalledWith(expect.anything(), task, undefined);
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: [REMOTE_WORKSPACE_QUERY_KEY] });
  });
});
