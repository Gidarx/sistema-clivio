import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSupabaseBrowserClient } from '../lib/supabase';
import { persistClientMutation, persistContentMutation, persistTaskMutation } from '../data/supabase/workspaceService';
import { getWorkspaceStateQueryKey } from './useWorkspaceQuery';
import { Activity, Client, Content, Task, WorkspaceState } from '../types';

type ClientMutationVariables = {
  entity: Client;
  activity?: Activity;
};

type ContentMutationVariables = {
  entity: Content;
  activity?: Activity;
  relatedTask?: Task;
};

type TaskMutationVariables = {
  entity: Task;
  activity?: Activity;
};

type WorkspaceStateMutationContext = {
  previousState?: WorkspaceState;
  workspaceId: string;
};

function upsertById<TEntity extends { id: string }>(items: TEntity[], entity: TEntity) {
  const existingIndex = items.findIndex((item) => item.id === entity.id);
  if (existingIndex === -1) {
    return [entity, ...items];
  }

  return items.map((item) => (item.id === entity.id ? entity : item));
}

function patchWorkspaceStateQuery(
  queryClient: QueryClient,
  workspaceId: string,
  updater: (current: WorkspaceState) => WorkspaceState,
) {
  const queryKey = getWorkspaceStateQueryKey(workspaceId);
  const previousState = queryClient.getQueryData<WorkspaceState>(queryKey);

  if (previousState) {
    queryClient.setQueryData<WorkspaceState>(queryKey, updater(previousState));
  }

  return previousState;
}

async function invalidateWorkspaceStateQuery(queryClient: QueryClient, workspaceId: string) {
  await queryClient.invalidateQueries({ queryKey: getWorkspaceStateQueryKey(workspaceId) });
}

function createWorkspaceStateMutationHandlers<
  TEntity extends { id: string; workspaceId: string },
  TVariables extends { entity: TEntity },
>(
  queryClient: QueryClient,
  patch: (current: WorkspaceState, variables: TVariables) => WorkspaceState,
) {
  return {
    onMutate: async (variables: TVariables): Promise<WorkspaceStateMutationContext> => {
      const workspaceId = variables.entity.workspaceId;
      await queryClient.cancelQueries({ queryKey: getWorkspaceStateQueryKey(workspaceId) });
      const previousState = patchWorkspaceStateQuery(queryClient, workspaceId, (current) => patch(current, variables));
      return {
        previousState,
        workspaceId,
      };
    },
    onError: (_error: unknown, _variables: TVariables, context?: WorkspaceStateMutationContext) => {
      if (!context?.previousState) {
        return;
      }

      queryClient.setQueryData(getWorkspaceStateQueryKey(context.workspaceId), context.previousState);
    },
    onSettled: async (_data: unknown, _error: unknown, variables: TVariables) => {
      await invalidateWorkspaceStateQuery(queryClient, variables.entity.workspaceId);
    },
  };
}

export function createClientMutationOptions(queryClient: QueryClient) {
  const cacheHandlers = createWorkspaceStateMutationHandlers<Client, ClientMutationVariables>(queryClient, (current, { entity }) => ({
    ...current,
    clients: upsertById(current.clients, entity),
  }));

  return {
    mutationFn: async ({ entity, activity }: ClientMutationVariables) => {
      const client = getSupabaseBrowserClient();
      return persistClientMutation(client, entity, activity);
    },
    ...cacheHandlers,
  };
}

export function createContentMutationOptions(queryClient: QueryClient) {
  const cacheHandlers = createWorkspaceStateMutationHandlers<Content, ContentMutationVariables>(
    queryClient,
    (current, { entity, relatedTask }) => ({
      ...current,
      contents: upsertById(current.contents, entity),
      tasks: relatedTask ? upsertById(current.tasks, relatedTask) : current.tasks,
    }),
  );

  return {
    mutationFn: async ({ entity, activity, relatedTask }: ContentMutationVariables) => {
      const client = getSupabaseBrowserClient();
      await persistContentMutation(client, entity, activity);
      if (relatedTask) {
        await persistTaskMutation(client, relatedTask);
      }
    },
    ...cacheHandlers,
  };
}

export function createTaskMutationOptions(queryClient: QueryClient) {
  const cacheHandlers = createWorkspaceStateMutationHandlers<Task, TaskMutationVariables>(queryClient, (current, { entity }) => ({
    ...current,
    tasks: upsertById(current.tasks, entity),
  }));

  return {
    mutationFn: async ({ entity, activity }: TaskMutationVariables) => {
      const client = getSupabaseBrowserClient();
      return persistTaskMutation(client, entity, activity);
    },
    ...cacheHandlers,
  };
}

export function useClientMutation() {
  const queryClient = useQueryClient();
  return useMutation(createClientMutationOptions(queryClient));
}

export function useContentMutation() {
  const queryClient = useQueryClient();
  return useMutation(createContentMutationOptions(queryClient));
}

export function useTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation(createTaskMutationOptions(queryClient));
}
