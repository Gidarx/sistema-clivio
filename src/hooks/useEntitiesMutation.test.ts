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
import { getWorkspaceStateQueryKey } from './useWorkspaceQuery';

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
    queryClient.setQueryData(getWorkspaceStateQueryKey(mockWorkspace.workspace.id), {
      ...mockWorkspace,
      notificationReads: [],
    });
  });

  it('aplica optimistic update em clientes e invalida apenas o estado do workspace afetado', async () => {
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    const options = createClientMutationOptions(queryClient);
    const client = {
      ...mockWorkspace.clients[0]!,
      name: 'Cliente Atualizado',
    };
    const activity = mockWorkspace.activities[0]!;

    const context = await options.onMutate?.({ entity: client, activity });
    const stateAfterMutate = queryClient.getQueryData(getWorkspaceStateQueryKey(client.workspaceId));

    await options.mutationFn({ entity: client, activity });
    await options.onSettled?.(undefined, null, { entity: client, activity });

    expect((stateAfterMutate as typeof mockWorkspace).clients.find((item) => item.id === client.id)?.name).toBe(
      'Cliente Atualizado',
    );
    expect(persistClientMutation).toHaveBeenCalledWith(expect.anything(), client, activity);
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: getWorkspaceStateQueryKey(client.workspaceId) });
  });

  it('aplica optimistic update em conteudo e tarefa relacionada antes da revalidacao', async () => {
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries').mockResolvedValue();
    const options = createContentMutationOptions(queryClient);
    const content = {
      ...mockWorkspace.contents[0]!,
      title: 'Conteudo Ajustado',
    };
    const relatedTask = {
      ...mockWorkspace.tasks[0]!,
      title: 'Produzir Conteudo Ajustado',
    };
    const activity = mockWorkspace.activities[0]!;

    const context = await options.onMutate?.({ entity: content, activity, relatedTask });
    const stateAfterMutate = queryClient.getQueryData(getWorkspaceStateQueryKey(content.workspaceId)) as typeof mockWorkspace;

    await options.mutationFn({ entity: content, activity, relatedTask });
    await options.onSettled?.(undefined, null, { entity: content, activity, relatedTask });

    expect(stateAfterMutate.contents.find((item) => item.id === content.id)?.title).toBe('Conteudo Ajustado');
    expect(stateAfterMutate.tasks.find((item) => item.id === relatedTask.id)?.title).toBe(
      'Produzir Conteudo Ajustado',
    );
    expect(persistContentMutation).toHaveBeenCalledWith(expect.anything(), content, activity);
    expect(persistTaskMutation).toHaveBeenCalledWith(expect.anything(), relatedTask);
    expect(vi.mocked(persistContentMutation).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(persistTaskMutation).mock.invocationCallOrder[0]!,
    );
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: getWorkspaceStateQueryKey(content.workspaceId) });
  });

  it('faz rollback do optimistic update de tarefa quando a persistencia falha', async () => {
    const options = createTaskMutationOptions(queryClient);
    const task = {
      ...mockWorkspace.tasks[1]!,
      title: 'Task Otimista',
    };

    const context = await options.onMutate?.({ entity: task });
    expect(
      (queryClient.getQueryData(getWorkspaceStateQueryKey(task.workspaceId)) as typeof mockWorkspace).tasks.find(
        (item) => item.id === task.id,
      )?.title,
    ).toBe('Task Otimista');

    options.onError?.(new Error('persist failure'), { entity: task }, context);

    expect(
      (queryClient.getQueryData(getWorkspaceStateQueryKey(task.workspaceId)) as typeof mockWorkspace).tasks.find(
        (item) => item.id === task.id,
      )?.title,
    ).toBe(mockWorkspace.tasks[1]?.title);
  });
});
