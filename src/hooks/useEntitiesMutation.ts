import { QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSupabaseBrowserClient } from '../lib/supabase';
import { persistClientMutation, persistContentMutation, persistTaskMutation } from '../data/supabase/workspaceService';
import { REMOTE_WORKSPACE_QUERY_KEY } from './useWorkspaceQuery';
import { Client, Content, Task, Activity } from '../types';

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

async function invalidateRemoteWorkspaceQueries(queryClient: QueryClient) {
  await queryClient.invalidateQueries({ queryKey: [REMOTE_WORKSPACE_QUERY_KEY] });
}

export function createClientMutationOptions(queryClient: QueryClient) {
  return {
    mutationFn: async ({ entity, activity }: ClientMutationVariables) => {
      const client = getSupabaseBrowserClient();
      return persistClientMutation(client, entity, activity);
    },
    onSuccess: async () => {
      await invalidateRemoteWorkspaceQueries(queryClient);
    },
  };
}

export function createContentMutationOptions(queryClient: QueryClient) {
  return {
    mutationFn: async ({ entity, activity, relatedTask }: ContentMutationVariables) => {
      const client = getSupabaseBrowserClient();
      await persistContentMutation(client, entity, activity);
      if (relatedTask) {
        await persistTaskMutation(client, relatedTask);
      }
    },
    onSuccess: async () => {
      await invalidateRemoteWorkspaceQueries(queryClient);
    },
  };
}

export function createTaskMutationOptions(queryClient: QueryClient) {
  return {
    mutationFn: async ({ entity, activity }: TaskMutationVariables) => {
      const client = getSupabaseBrowserClient();
      return persistTaskMutation(client, entity, activity);
    },
    onSuccess: async () => {
      await invalidateRemoteWorkspaceQueries(queryClient);
    },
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
