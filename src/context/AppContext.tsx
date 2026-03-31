import React, { createContext, startTransition, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  fetchRemoteWorkspaceSnapshotWithCache,
  getWorkspaceNotificationReadsQueryKey,
  hydrateRemoteWorkspaceSnapshot,
  useRemoteWorkspaceQuery,
  type RemoteWorkspaceSnapshot,
} from '../hooks/useWorkspaceQuery';
import { useClientMutation, useContentMutation, useTaskMutation } from '../hooks/useEntitiesMutation';
import {
  createEmptyWorkspaceState,
  createLocalStorageWorkspaceRepository,
  DEFAULT_ACTOR_ID,
  DEFAULT_WORKSPACE_ID,
  mergeCurrentUserIntoWorkspace,
  normalizeWorkspaceState,
} from '../data/workspaceRepository';
import {
  acceptWorkspaceInvitationRemote,
  archiveWorkspaceMemberRemote,
  createWorkspaceInvitationRemote,
  createWorkspaceRemote,
  deleteWorkspaceRemote,
  persistCampaignMutation,
  persistClientMutation,
  persistContentMutation,
  persistNotificationReads,
  persistProjectMutation,
  persistProjectDeliverableMutation,
  persistProjectStageMutation,
  persistResourceMutation,
  persistSettingsMutation,
  persistTaskMutation,
  revokeWorkspaceInvitationRemote,
  updateWorkspaceRemote,
  updateWorkspaceMemberRoleRemote,
} from '../data/supabase/workspaceService';
import { resolveResourceUrl, uploadWorkspaceResourceFile } from '../data/supabase/resourceStorage';
import {
  ActivityInput,
  archiveCampaignMutation,
  archiveClientMutation,
  archiveContentMutation,
  archiveProjectMutation,
  archiveProjectDeliverableMutation,
  archiveProjectStageMutation,
  createCampaignMutation,
  createClientMutation,
  createContentMutation,
  createProjectMutation,
  createProjectDeliverableMutation,
  createProjectStageMutation,
  createResourceMutation,
  createTaskMutation,
  duplicateContentMutation,
  moveContentMutation,
  MutationResult,
  updateCampaignMutation,
  updateClientMutation,
  updateContentMutation,
  updateProjectMutation,
  updateProjectDeliverableMutation,
  updateProjectStageMutation,
  updateSettingsMutation,
  updateTaskMutation,
  updateWorkspaceMutation,
} from '../domain/workspaceMutations';
import { WorkspaceValidationError } from '../domain/workspaceValidation';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '../lib/supabase';
import {
  Activity,
  Campaign,
  CampaignFormValues,
  Client,
  ClientFormValues,
  Content,
  ContentFormValues,
  NotificationItem,
  NotificationRead,
  ProjectDeliverableFormValues,
  ProjectStageFormValues,
  Resource,
  ResourceFormValues,
  ProjectFormValues,
  Task,
  TaskFormValues,
  Toast,
  ToastTone,
  User,
  WorkspaceAccessSummary,
  WorkspaceFormValues,
  WorkspaceInvitation,
  WorkspaceInvitationFormValues,
  WorkspaceRole,
  WorkspaceSettings,
  WorkspaceState,
} from '../types';
import { createId } from '../utils/format';
import { canManageWorkspaceSettings, canMutateWorkspaceData } from '../utils/workspaceAccess';
import { buildWorkspaceNotifications } from '../domain/workspaceNotifications';
import { clearPersistedWorkspaceStateFromWindow } from '../utils/operationalStorage';
import { createSupabaseDebugId, logSupabaseDebug } from '../utils/supabaseDebug';
import { getUserFacingSupabaseSyncMessage } from '../utils/supabaseErrors';
import {
  buildLocalWorkspaceAccess,
  hasUsableWorkspaceSnapshot,
  persistBrowserNotificationsPreference,
  persistDeliveredNotifications,
  persistPreferredWorkspaceId,
  readBrowserNotificationsPreference,
  readDeliveredNotifications,
  readPreferredWorkspaceId,
  shouldNotifySharedTransientSupabaseIssue,
  summarizeWorkspaceStateForDebug,
  withActivity,
} from './appContextHelpers';
import {
  createSequentialOperationQueue,
  executeOptimisticMutation,
  type LocalMutationCommit,
} from './appContextCommandRuntime';

type AppContextValue = {
  state: WorkspaceState;
  currentUser: User | null;
  availableWorkspaces: WorkspaceAccessSummary[];
  workspaceInvitations: WorkspaceInvitation[];
  incomingInvitations: WorkspaceInvitation[];
  currentWorkspaceId: string;
  currentWorkspaceRole: WorkspaceRole | null;
  currentUserId: string;
  isBooting: boolean;
  isRemoteSyncing: boolean;
  isWorkspaceSwitching: boolean;
  toasts: Toast[];
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  browserNotificationsEnabled: boolean;
  browserNotificationPermission: NotificationPermission | 'unsupported';
  switchWorkspace: (workspaceId: string) => Promise<void>;
  createWorkspace: (values: WorkspaceFormValues) => Promise<string | undefined>;
  updateWorkspace: (workspaceId: string, name: string) => Promise<void>;
  deleteWorkspace: (workspaceId: string) => Promise<void>;
  inviteWorkspaceMember: (values: WorkspaceInvitationFormValues) => Promise<string | undefined>;
  acceptWorkspaceInvitation: (invitationId: string) => Promise<void>;
  revokeWorkspaceInvitation: (invitationId: string) => Promise<void>;
  updateWorkspaceMemberRole: (membershipId: string, role: WorkspaceRole) => Promise<void>;
  archiveWorkspaceMember: (membershipId: string) => Promise<void>;
  addClient: (values: ClientFormValues) => string;
  updateClient: (clientId: string, values: ClientFormValues) => void;
  archiveClient: (clientId: string) => void;
  addContent: (values: ContentFormValues) => string;
  updateContent: (contentId: string, values: ContentFormValues) => void;
  archiveContent: (contentId: string) => void;
  duplicateContent: (contentId: string) => string | undefined;
  moveContent: (contentId: string, publishDate: string) => void;
  addCampaign: (values: CampaignFormValues) => string;
  updateCampaign: (campaignId: string, values: CampaignFormValues) => void;
  archiveCampaign: (campaignId: string) => void;
  addProject: (values: ProjectFormValues) => string;
  updateProject: (projectId: string, values: ProjectFormValues) => void;
  archiveProject: (projectId: string) => void;
  addProjectStage: (values: ProjectStageFormValues) => string;
  updateProjectStage: (stageId: string, values: ProjectStageFormValues) => void;
  archiveProjectStage: (stageId: string) => void;
  addProjectDeliverable: (values: ProjectDeliverableFormValues) => string;
  updateProjectDeliverable: (deliverableId: string, values: ProjectDeliverableFormValues) => void;
  archiveProjectDeliverable: (deliverableId: string) => void;
  addTask: (values: TaskFormValues) => string;
  updateTask: (taskId: string, values: TaskFormValues) => void;
  addResource: (values: ResourceFormValues) => Promise<string | undefined>;
  updateSettings: (values: WorkspaceSettings) => void;
  openResource: (resource: Resource) => Promise<void>;
  notify: (title: string, tone?: ToastTone) => void;
  dismissToast: (toastId: string) => void;
  markNotificationRead: (notificationKey: string) => void;
  markAllNotificationsRead: () => void;
  setBrowserNotificationsEnabled: (enabled: boolean) => Promise<void>;
};

type AppProviderProps = React.PropsWithChildren<{
  currentUser?: User | null;
  authEnabled?: boolean;
}>;

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children, currentUser = null, authEnabled = false }: AppProviderProps) {
  const actorId = currentUser?.id ?? DEFAULT_ACTOR_ID;
  const currentUserId = currentUser?.id ?? null;
  const currentUserSnapshotKey = currentUser
    ? `${currentUser.id}:${currentUser.name}:${currentUser.email}:${currentUser.role}:${currentUser.avatarUrl ?? ''}`
    : 'anonymous';
  const remoteEnabled = authEnabled && isSupabaseConfigured() && Boolean(currentUser?.id);
  const queryClient = useQueryClient();
  const repositoryRef = useRef(createLocalStorageWorkspaceRepository());
  const [preferredWorkspaceId, setPreferredWorkspaceId] = useState<string | undefined>(() => readPreferredWorkspaceId());
  const preferredWorkspaceIdRef = useRef<string | undefined>(preferredWorkspaceId);
  const remoteWorkspaceQuery = useRemoteWorkspaceQuery(preferredWorkspaceId, currentUser, remoteEnabled);

  const clientMutation = useClientMutation();
  const contentMutation = useContentMutation();
  const taskMutation = useTaskMutation();

  const deliveredNotificationsRef = useRef<Set<string>>(new Set());
  const hasInitializedBrowserNotificationsRef = useRef(false);
  const [state, setState] = useState<WorkspaceState>(() =>
    remoteEnabled
      ? createEmptyWorkspaceState(currentUser ?? undefined)
      : normalizeWorkspaceState(mergeCurrentUserIntoWorkspace(repositoryRef.current.load(), currentUser ?? undefined), actorId),
  );
  const stateRef = useRef(state);
  const [remoteWorkspaceAccess, setRemoteWorkspaceAccess] = useState<WorkspaceAccessSummary[]>([]);
  const [workspaceInvitations, setWorkspaceInvitations] = useState<WorkspaceInvitation[]>([]);
  const [incomingInvitations, setIncomingInvitations] = useState<WorkspaceInvitation[]>([]);
  const [isBooting, setIsBooting] = useState(true);
  const [isRemoteSyncing, setIsRemoteSyncing] = useState(false);
  const [isWorkspaceSwitching, setIsWorkspaceSwitching] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [browserNotificationsEnabled, setBrowserNotificationsEnabledState] = useState(false);
  const [browserNotificationPermission, setBrowserNotificationPermission] = useState<NotificationPermission | 'unsupported'>(
    () => (typeof window !== 'undefined' && 'Notification' in window ? window.Notification.permission : 'unsupported'),
  );
  const remoteOperationQueueRef = useRef(
    createSequentialOperationQueue((pendingCount) => {
      setIsRemoteSyncing(pendingCount > 0);
    }),
  );

  useEffect(() => {
    preferredWorkspaceIdRef.current = preferredWorkspaceId;
  }, [preferredWorkspaceId]);

  useEffect(() => {
    if (!remoteEnabled) {
      setIsBooting(false);
      return;
    }

    if (!remoteWorkspaceQuery.data || !currentUser) {
      return;
    }

    applyRemoteWorkspaceSnapshot(remoteWorkspaceQuery.data);
    setIsBooting(false);
  }, [currentUser, queryClient, remoteEnabled, remoteWorkspaceQuery.data]);

  useEffect(() => {
    if (!remoteEnabled || !remoteWorkspaceQuery.error || !isBooting) {
      return;
    }

    const currentSnapshot = stateRef.current;
    const persistedSnapshot = normalizeWorkspaceState(
      mergeCurrentUserIntoWorkspace(repositoryRef.current.load(), currentUser ?? undefined),
      actorId,
    );
    const hasUsableCurrentSnapshot = hasUsableWorkspaceSnapshot(currentSnapshot);
    const hasUsablePersistedSnapshot = hasUsableWorkspaceSnapshot(persistedSnapshot);
    const fallbackState = hasUsableCurrentSnapshot
      ? currentSnapshot
      : hasUsablePersistedSnapshot
        ? persistedSnapshot
        : createEmptyWorkspaceState(currentUser ?? undefined);

    commitState(fallbackState);
    setRemoteWorkspaceAccess([]);
    setWorkspaceInvitations([]);
    setIncomingInvitations([]);
    setIsBooting(false);
    notifyTransientSupabaseIssue(getUserFacingSupabaseSyncMessage(remoteWorkspaceQuery.error, 'boot'), 'info');
  }, [actorId, currentUser, isBooting, remoteEnabled, remoteWorkspaceQuery.error]);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (!currentUser) return;

    const merged = normalizeWorkspaceState(mergeCurrentUserIntoWorkspace(stateRef.current, currentUser), actorId);
    stateRef.current = merged;
    startTransition(() => setState(merged));
  }, [actorId, currentUserSnapshotKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const workspaceId = state.workspace?.id ?? DEFAULT_WORKSPACE_ID;
    setBrowserNotificationsEnabledState(readBrowserNotificationsPreference(workspaceId, actorId));
    deliveredNotificationsRef.current = readDeliveredNotifications(workspaceId, actorId);
    hasInitializedBrowserNotificationsRef.current = false;

    if ('Notification' in window) {
      setBrowserNotificationPermission(window.Notification.permission);
    } else {
      setBrowserNotificationPermission('unsupported');
    }
  }, [actorId, state.workspace?.id]);

  const dismissToast = (toastId: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== toastId));
  };

  const notify = (title: string, tone: ToastTone = 'success') => {
    const toastId = createId('toast');
    setToasts((current) => [...current, { id: toastId, title, tone }]);
    window.setTimeout(() => dismissToast(toastId), 2800);
  };

  const notifyTransientSupabaseIssue = (title: string, tone: ToastTone = 'info') => {
    if (!shouldNotifySharedTransientSupabaseIssue(title)) {
      return;
    }
    notify(title, tone);
  };

  const getCurrentWorkspaceRole = () =>
    stateRef.current.memberships.find(
      (membership) =>
        membership.workspaceId === stateRef.current.workspace?.id &&
        membership.userId === actorId &&
        !membership.archivedAt,
    )?.role ?? null;

  const ensureDataMutationAccess = () => {
    if (!remoteEnabled) return true;
    if (canMutateWorkspaceData(getCurrentWorkspaceRole())) return true;
    notify('Seu papel atual tem acesso somente leitura neste workspace.', 'error');
    return false;
  };

  const ensureSettingsMutationAccess = () => {
    if (!remoteEnabled) return true;
    if (canManageWorkspaceSettings(getCurrentWorkspaceRole())) return true;
    notify('Seu papel atual não pode alterar as configurações deste workspace.', 'error');
    return false;
  };

  const applyPreferredWorkspaceSelection = (nextPreferredWorkspaceId?: string) => {
    preferredWorkspaceIdRef.current = nextPreferredWorkspaceId;
    setPreferredWorkspaceId((current) => (current === nextPreferredWorkspaceId ? current : nextPreferredWorkspaceId));
    if (!remoteEnabled && nextPreferredWorkspaceId) {
      persistPreferredWorkspaceId(nextPreferredWorkspaceId);
    }
  };

  const commitState = (nextState: WorkspaceState) => {
    const normalized = normalizeWorkspaceState(nextState, actorId);
    stateRef.current = normalized;
    if (!remoteEnabled) {
      repositoryRef.current.save(normalized);
    }
    if (normalized.workspace?.id) {
      applyPreferredWorkspaceSelection(normalized.workspace.id);
    }
    startTransition(() => setState(normalized));
    return normalized;
  };

  const applyRemoteWorkspaceSnapshot = (snapshot: RemoteWorkspaceSnapshot) => {
    if (currentUser) {
      hydrateRemoteWorkspaceSnapshot(queryClient, currentUser, snapshot, preferredWorkspaceIdRef.current);
    }
    setRemoteWorkspaceAccess(snapshot.workspaceAccess);
    setIncomingInvitations(snapshot.incomingInvitations);
    setWorkspaceInvitations(snapshot.workspaceInvitations);
    applyPreferredWorkspaceSelection(snapshot.activeWorkspaceId);
    return commitState(mergeCurrentUserIntoWorkspace(snapshot.workspaceState, currentUser ?? undefined));
  };

  const syncRemoteWorkspace = async (preferredWorkspaceId?: string, reason = 'generic-sync') => {
    if (!remoteEnabled || !currentUser) {
      return stateRef.current;
    }

    const operationId = createSupabaseDebugId('workspace-sync');
    logSupabaseDebug('info', 'workspace-sync', 'Remote workspace sync started', {
      operationId,
      reason,
      currentUserId: currentUser.id,
      preferredWorkspaceId: preferredWorkspaceId ?? null,
      persistedPreferredWorkspaceId: preferredWorkspaceIdRef.current ?? null,
      strictModeHint: import.meta.env.DEV ? 'React StrictMode can run mount effects twice in development.' : null,
    });

    const snapshot = await fetchRemoteWorkspaceSnapshotWithCache(queryClient, preferredWorkspaceId, currentUser);
    const activeAccess = snapshot.workspaceAccess.find((item) => item.workspace.id === snapshot.activeWorkspaceId);

    logSupabaseDebug('info', 'workspace-sync', 'Workspace access summaries loaded', {
      operationId,
      reason,
      currentUserId: currentUser.id,
      workspaceCount: snapshot.workspaceAccess.length,
      workspaceIds: snapshot.workspaceAccess.map((item) => item.workspace.id),
    });

    logSupabaseDebug('info', 'workspace-sync', 'Active workspace resolved', {
      operationId,
      reason,
      currentUserId: currentUser.id,
      workspaceId: snapshot.activeWorkspaceId,
      workspaceRole: activeAccess?.membership.role ?? null,
    });

    const committedState = applyRemoteWorkspaceSnapshot(snapshot);
    logSupabaseDebug('info', 'workspace-sync', 'Remote workspace sync completed', {
      operationId,
      reason,
      currentUserId: currentUser.id,
      workspaceId: committedState.workspace?.id ?? null,
      summary: summarizeWorkspaceStateForDebug(committedState),
      incomingInvitationCount: snapshot.incomingInvitations.length,
      workspaceInvitationCount: snapshot.workspaceInvitations.length,
    });
    return committedState;
  };

  useEffect(() => {
    if (!remoteEnabled) return;
    clearPersistedWorkspaceStateFromWindow();
    applyPreferredWorkspaceSelection(undefined);
    setRemoteWorkspaceAccess([]);
    setWorkspaceInvitations([]);
    setIncomingInvitations([]);
    setIsBooting(true);
  }, [currentUserId, remoteEnabled]);

  useEffect(() => {
    if (!isBooting && !remoteEnabled) {
      repositoryRef.current.save(state);
    }
  }, [isBooting, remoteEnabled, state]);

  const enqueueRemoteOperation = <T,>(operation: () => Promise<T>) => {
    if (!remoteEnabled || !currentUser) {
      return Promise.resolve(undefined as T);
    }

    const queued = remoteOperationQueueRef.current.enqueue(operation);

    return queued
      .catch(async (error) => {
        notifyTransientSupabaseIssue(getUserFacingSupabaseSyncMessage(error, 'mutation'), 'error');
        try {
          await syncRemoteWorkspace();
        } catch {
          // keep optimistic state if remote reconciliation also fails
        }
        throw error;
      });
  };

  const applyLocalMutation = <TResult,>(
    mutation: (current: WorkspaceState) => MutationResult<TResult>,
  ): LocalMutationCommit<TResult> | undefined => {
    try {
      const outcome = mutation(stateRef.current);
      const nextState = commitState(withActivity(outcome.nextState, actorId, outcome.activity));
      if (outcome.notification) {
        notify(outcome.notification.title, outcome.notification.tone);
      }
      return {
        outcome,
        nextState,
        activity: outcome.activity ? nextState.activities[0] : undefined,
      };
    } catch (error) {
      if (error instanceof WorkspaceValidationError) {
        notify(error.message, 'error');
        return undefined;
      }
      notify('Não foi possível concluir a operação.', 'error');
      throw error;
    }
  };

  const runOptimisticMutation = <TResult, TPayload>(options: {
    mutation: (current: WorkspaceState) => MutationResult<TResult>;
    getRemotePayload: (commit: LocalMutationCommit<TResult>) => TPayload | undefined;
    persistRemote: (payload: TPayload, commit: LocalMutationCommit<TResult>) => Promise<unknown>;
  }) => executeOptimisticMutation(applyLocalMutation, enqueueRemoteOperation, options);

  const switchWorkspace = async (workspaceId: string) => {
    if (!remoteEnabled || !currentUser) {
      notify('Troca de workspace exige sessão autenticada no Supabase.', 'info');
      return;
    }

    if (workspaceId === stateRef.current.workspace?.id) {
      return;
    }

    setIsWorkspaceSwitching(true);
    try {
      await syncRemoteWorkspace(workspaceId);
      notify('Workspace alterado com sucesso.', 'info');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Não foi possível trocar de workspace.', 'error');
    } finally {
      setIsWorkspaceSwitching(false);
    }
  };

  const createWorkspace = async (values: WorkspaceFormValues) => {
    if (!remoteEnabled || !currentUser) {
      notify('Criação de workspace exige sessão autenticada no Supabase.', 'info');
      return undefined;
    }

    setIsWorkspaceSwitching(true);
    try {
      const workspaceId = await enqueueRemoteOperation(() =>
        createWorkspaceRemote(getSupabaseBrowserClient(), values.name, values.mode),
      );
      await syncRemoteWorkspace(workspaceId);
      notify('Novo workspace criado.', 'success');
      return workspaceId;
    } catch {
      return undefined;
    } finally {
      setIsWorkspaceSwitching(false);
    }
  };

  const updateWorkspace = async (workspaceId: string, name: string) => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      notify('Informe um nome válido para o workspace.', 'error');
      return;
    }

    if (!remoteEnabled || !currentUser) {
      applyLocalMutation((current) => updateWorkspaceMutation(current, trimmedName, actorId));
      return;
    }

    const targetWorkspace =
      remoteWorkspaceAccess.find((item) => item.workspace.id === workspaceId)?.workspace ??
      (stateRef.current.workspace?.id === workspaceId ? stateRef.current.workspace : undefined);

    if (!targetWorkspace) {
      notify('Workspace não encontrado para edição.', 'error');
      return;
    }

    if (targetWorkspace.name.trim() === trimmedName) {
      return;
    }

    try {
      await enqueueRemoteOperation(() => updateWorkspaceRemote(getSupabaseBrowserClient(), workspaceId, trimmedName));
      await syncRemoteWorkspace(workspaceId, 'workspace-identity-update');
      notify('Workspace atualizado.', 'success');
    } catch {
      // handled by enqueueRemoteOperation
    }
  };

  const deleteWorkspace = async (workspaceId: string) => {
    if (!remoteEnabled || !currentUser) {
      notify('Exclusao de workspace exige sessao autenticada no Supabase.', 'info');
      return;
    }

    const targetWorkspace =
      remoteWorkspaceAccess.find((item) => item.workspace.id === workspaceId)?.workspace ??
      (stateRef.current.workspace?.id === workspaceId ? stateRef.current.workspace : undefined);

    if (!targetWorkspace) {
      notify('Workspace nao encontrado para exclusao.', 'error');
      return;
    }

    if (targetWorkspace.createdById !== currentUser.id) {
      notify('Apenas o criador do workspace pode exclui-lo.', 'error');
      return;
    }

    setIsWorkspaceSwitching(true);
    try {
      await enqueueRemoteOperation(() => deleteWorkspaceRemote(getSupabaseBrowserClient(), workspaceId));

      const nextWorkspaceId =
        stateRef.current.workspace?.id && stateRef.current.workspace.id !== workspaceId
          ? stateRef.current.workspace.id
          : remoteWorkspaceAccess.find((item) => item.workspace.id !== workspaceId)?.workspace.id;

      await syncRemoteWorkspace(nextWorkspaceId);
      notify('Workspace excluido permanentemente.', 'success');
    } catch (error) {
      throw error;
    } finally {
      setIsWorkspaceSwitching(false);
    }
  };

  const inviteWorkspaceMember = async (values: WorkspaceInvitationFormValues) => {
    if (!remoteEnabled || !currentUser || !stateRef.current.workspace?.id) {
      notify('Convites exigem sessão autenticada no Supabase.', 'info');
      return undefined;
    }

    try {
      const invitationId = await enqueueRemoteOperation(() =>
        createWorkspaceInvitationRemote(
          getSupabaseBrowserClient(),
          stateRef.current.workspace!.id,
          values.email,
          values.role,
        ),
      );
      await syncRemoteWorkspace(stateRef.current.workspace.id);
      notify('Convite registrado para este workspace.', 'success');
      return invitationId;
    } catch {
      return undefined;
    }
  };

  const acceptWorkspaceInvitation = async (invitationId: string) => {
    if (!remoteEnabled || !currentUser) {
      notify('Aceitar convites exige sessão autenticada no Supabase.', 'info');
      return;
    }

    setIsWorkspaceSwitching(true);
    try {
      const workspaceId = await enqueueRemoteOperation(() =>
        acceptWorkspaceInvitationRemote(getSupabaseBrowserClient(), invitationId),
      );
      await syncRemoteWorkspace(workspaceId);
      notify('Convite aceito. Workspace liberado para uso.', 'success');
    } catch {
    } finally {
      setIsWorkspaceSwitching(false);
    }
  };

  const revokeWorkspaceInvitation = async (invitationId: string) => {
    if (!remoteEnabled || !currentUser || !stateRef.current.workspace?.id) {
      notify('Revogar convites exige sessão autenticada no Supabase.', 'info');
      return;
    }

    try {
      await enqueueRemoteOperation(() =>
        revokeWorkspaceInvitationRemote(getSupabaseBrowserClient(), invitationId),
      );
      await syncRemoteWorkspace(stateRef.current.workspace.id);
      notify('Convite revogado.', 'info');
    } catch {
    }
  };

  const updateWorkspaceMemberRole = async (membershipId: string, role: WorkspaceRole) => {
    if (!remoteEnabled || !currentUser || !stateRef.current.workspace?.id) {
      notify('Alterar papéis exige sessão autenticada no Supabase.', 'info');
      return;
    }

    try {
      await enqueueRemoteOperation(() =>
        updateWorkspaceMemberRoleRemote(getSupabaseBrowserClient(), membershipId, role),
      );
      await syncRemoteWorkspace(stateRef.current.workspace.id);
      notify('Papel do membro atualizado.', 'success');
    } catch {
    }
  };

  const archiveWorkspaceMember = async (membershipId: string) => {
    if (!remoteEnabled || !currentUser || !stateRef.current.workspace?.id) {
      notify('Remover membros exige sessão autenticada no Supabase.', 'info');
      return;
    }

    try {
      await enqueueRemoteOperation(() =>
        archiveWorkspaceMemberRemote(getSupabaseBrowserClient(), membershipId),
      );
      await syncRemoteWorkspace(stateRef.current.workspace.id);
      notify('Membro removido do workspace.', 'info');
    } catch {
    }
  };

  const addClient = (values: ClientFormValues) => {
    if (!ensureDataMutationAccess()) return '';
    return (
      runOptimisticMutation({
        mutation: (current) => createClientMutation(current, values, actorId),
        getRemotePayload: (commit) => {
          const clientId = commit.outcome.result;
          if (!clientId) return undefined;
          const entity = commit.nextState.clients.find((item) => item.id === clientId);
          return entity ? { entity } : undefined;
        },
        persistRemote: ({ entity }, commit) => clientMutation.mutateAsync({ entity, activity: commit.activity }),
      }) ?? ''
    );
  };

  const updateClient = (clientId: string, values: ClientFormValues) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => updateClientMutation(current, clientId, values, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.clients.find((item) => item.id === clientId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => clientMutation.mutateAsync({ entity, activity: commit.activity }),
    });
  };

  const archiveClient = (clientId: string) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => archiveClientMutation(current, clientId, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.clients.find((item) => item.id === clientId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => clientMutation.mutateAsync({ entity, activity: commit.activity }),
    });
  };

  const addContent = (values: ContentFormValues) => {
    if (!ensureDataMutationAccess()) return '';
    return (
      runOptimisticMutation({
        mutation: (current) => createContentMutation(current, values, actorId),
        getRemotePayload: (commit) => {
          const contentId = commit.outcome.result;
          if (!contentId) return undefined;
          const entity = commit.nextState.contents.find((item) => item.id === contentId);
          if (!entity) return undefined;
          return {
            entity,
            relatedTask: commit.nextState.tasks.find((item) => item.contentId === contentId),
          };
        },
        persistRemote: ({ entity, relatedTask }, commit) =>
          contentMutation.mutateAsync({ entity, activity: commit.activity, relatedTask }),
      }) ?? ''
    );
  };

  const updateContent = (contentId: string, values: ContentFormValues) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => updateContentMutation(current, contentId, values, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.contents.find((item) => item.id === contentId);
        if (!entity) return undefined;
        return {
          entity,
          relatedTask: commit.nextState.tasks.find((item) => item.contentId === contentId),
        };
      },
      persistRemote: ({ entity, relatedTask }, commit) =>
        contentMutation.mutateAsync({ entity, activity: commit.activity, relatedTask }),
    });
  };

  const archiveContent = (contentId: string) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => archiveContentMutation(current, contentId, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.contents.find((item) => item.id === contentId);
        if (!entity) return undefined;
        return {
          entity,
          relatedTask: commit.nextState.tasks.find((item) => item.contentId === contentId),
        };
      },
      persistRemote: ({ entity, relatedTask }, commit) =>
        contentMutation.mutateAsync({ entity, activity: commit.activity, relatedTask }),
    });
  };

  const duplicateContent = (contentId: string) => {
    if (!ensureDataMutationAccess()) return undefined;
    return runOptimisticMutation({
      mutation: (current) => duplicateContentMutation(current, contentId, actorId),
      getRemotePayload: (commit) => {
        const nextId = commit.outcome.result;
        if (!nextId) return undefined;
        const entity = commit.nextState.contents.find((item) => item.id === nextId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => persistContentMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const moveContent = (contentId: string, publishDate: string) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => moveContentMutation(current, contentId, publishDate, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.contents.find((item) => item.id === contentId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => persistContentMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const addCampaign = (values: CampaignFormValues) => {
    if (!ensureDataMutationAccess()) return '';
    return (
      runOptimisticMutation({
        mutation: (current) => createCampaignMutation(current, values, actorId),
        getRemotePayload: (commit) => {
          const campaignId = commit.outcome.result;
          if (!campaignId) return undefined;
          const entity = commit.nextState.campaigns.find((item) => item.id === campaignId);
          return entity ? { entity } : undefined;
        },
        persistRemote: ({ entity }, commit) =>
          persistCampaignMutation(getSupabaseBrowserClient(), entity, commit.activity),
      }) ?? ''
    );
  };

  const updateCampaign = (campaignId: string, values: CampaignFormValues) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => updateCampaignMutation(current, campaignId, values, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.campaigns.find((item) => item.id === campaignId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => persistCampaignMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const archiveCampaign = (campaignId: string) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => archiveCampaignMutation(current, campaignId, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.campaigns.find((item) => item.id === campaignId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => persistCampaignMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const addProject = (values: ProjectFormValues) => {
    if (!ensureDataMutationAccess()) return '';
    return (
      runOptimisticMutation({
        mutation: (current) => createProjectMutation(current, values, actorId),
        getRemotePayload: (commit) => {
          const projectId = commit.outcome.result;
          if (!projectId) return undefined;
          const entity = commit.nextState.projects.find((item) => item.id === projectId);
          return entity ? { entity } : undefined;
        },
        persistRemote: ({ entity }, commit) => persistProjectMutation(getSupabaseBrowserClient(), entity, commit.activity),
      }) ?? ''
    );
  };

  const updateProject = (projectId: string, values: ProjectFormValues) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => updateProjectMutation(current, projectId, values, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.projects.find((item) => item.id === projectId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => persistProjectMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const archiveProject = (projectId: string) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => archiveProjectMutation(current, projectId, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.projects.find((item) => item.id === projectId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => persistProjectMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const addProjectStage = (values: ProjectStageFormValues) => {
    if (!ensureDataMutationAccess()) return '';
    return (
      runOptimisticMutation({
        mutation: (current) => createProjectStageMutation(current, values, actorId),
        getRemotePayload: (commit) => {
          const stageId = commit.outcome.result;
          if (!stageId) return undefined;
          const entity = commit.nextState.projectStages.find((item) => item.id === stageId);
          return entity ? { entity } : undefined;
        },
        persistRemote: ({ entity }, commit) =>
          persistProjectStageMutation(getSupabaseBrowserClient(), entity, commit.activity),
      }) ?? ''
    );
  };

  const updateProjectStage = (stageId: string, values: ProjectStageFormValues) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => updateProjectStageMutation(current, stageId, values, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.projectStages.find((item) => item.id === stageId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => persistProjectStageMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const archiveProjectStage = (stageId: string) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => archiveProjectStageMutation(current, stageId, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.projectStages.find((item) => item.id === stageId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => persistProjectStageMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const addProjectDeliverable = (values: ProjectDeliverableFormValues) => {
    if (!ensureDataMutationAccess()) return '';
    return (
      runOptimisticMutation({
        mutation: (current) => createProjectDeliverableMutation(current, values, actorId),
        getRemotePayload: (commit) => {
          const deliverableId = commit.outcome.result;
          if (!deliverableId) return undefined;
          const entity = commit.nextState.projectDeliverables.find((item) => item.id === deliverableId);
          return entity ? { entity } : undefined;
        },
        persistRemote: ({ entity }, commit) =>
          persistProjectDeliverableMutation(getSupabaseBrowserClient(), entity, commit.activity),
      }) ?? ''
    );
  };

  const updateProjectDeliverable = (deliverableId: string, values: ProjectDeliverableFormValues) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => updateProjectDeliverableMutation(current, deliverableId, values, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.projectDeliverables.find((item) => item.id === deliverableId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) =>
        persistProjectDeliverableMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const archiveProjectDeliverable = (deliverableId: string) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => archiveProjectDeliverableMutation(current, deliverableId, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.projectDeliverables.find((item) => item.id === deliverableId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) =>
        persistProjectDeliverableMutation(getSupabaseBrowserClient(), entity, commit.activity),
    });
  };

  const addTask = (values: TaskFormValues) => {
    if (!ensureDataMutationAccess()) return '';
    return (
      runOptimisticMutation({
        mutation: (current) => createTaskMutation(current, values, actorId),
        getRemotePayload: (commit) => {
          const taskId = commit.outcome.result;
          if (!taskId) return undefined;
          const entity = commit.nextState.tasks.find((item) => item.id === taskId);
          return entity ? { entity } : undefined;
        },
        persistRemote: ({ entity }, commit) => taskMutation.mutateAsync({ entity, activity: commit.activity }),
      }) ?? ''
    );
  };

  const updateTask = (taskId: string, values: TaskFormValues) => {
    if (!ensureDataMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => updateTaskMutation(current, taskId, values, actorId),
      getRemotePayload: (commit) => {
        const entity = commit.nextState.tasks.find((item) => item.id === taskId);
        return entity ? { entity } : undefined;
      },
      persistRemote: ({ entity }, commit) => taskMutation.mutateAsync({ entity, activity: commit.activity }),
    });
  };

  const addResource = async (values: ResourceFormValues) => {
    if (!ensureDataMutationAccess()) return undefined;
    const resourceId = createId('resource');
    let persistableValues: ResourceFormValues = values;

    if (values.kind === 'file' && values.uploadFile) {
      if (!remoteEnabled || !stateRef.current.workspace?.id) {
        notify('Upload real exige sessão autenticada no Supabase.', 'error');
        return undefined;
      }

      const uploaded = await uploadWorkspaceResourceFile(getSupabaseBrowserClient(), {
        workspaceId: stateRef.current.workspace.id,
        entityType: values.entityType,
        entityId: values.entityId,
        resourceId,
        file: values.uploadFile,
      });

      persistableValues = {
        ...values,
        url: uploaded.url,
        file: uploaded.file,
        uploadFile: undefined,
      };
    }

    const commit = applyLocalMutation((current) => createResourceMutation(current, persistableValues, actorId, resourceId));
    const entity = commit?.nextState.resources.find((item) => item.id === resourceId);

    if (entity) {
      await enqueueRemoteOperation(() => persistResourceMutation(getSupabaseBrowserClient(), entity, commit.activity));
      return resourceId;
    }

    return undefined;
  };

  const updateSettings = (values: WorkspaceSettings) => {
    if (!ensureSettingsMutationAccess()) return;
    runOptimisticMutation({
      mutation: (current) => updateSettingsMutation(current, values, actorId),
      getRemotePayload: (commit) => {
        const workspaceId = commit.nextState.workspace?.id;
        return workspaceId ? { workspaceId } : undefined;
      },
      persistRemote: ({ workspaceId }, commit) =>
        persistSettingsMutation(getSupabaseBrowserClient(), workspaceId, values, actorId, commit.activity),
    });
  };

  const openResource = async (resource: Resource) => {
    try {
      const href =
        remoteEnabled && resource.file?.storageProvider === 'supabase'
          ? await resolveResourceUrl(getSupabaseBrowserClient(), resource)
          : resource.url;
      window.open(href, '_blank', 'noopener,noreferrer');
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Não foi possível abrir este material.', 'error');
    }
  };

  const persistNotificationReadState = (notificationKeys: string[]) => {
    if (!notificationKeys.length) return;

    const workspaceId = stateRef.current.workspace?.id ?? DEFAULT_WORKSPACE_ID;
    const now = new Date().toISOString();
    const nextReads = new Map<string, NotificationRead>(
      stateRef.current.notificationReads.map((item) => [item.notificationKey, item]),
    );

    for (const notificationKey of notificationKeys) {
      const existing = nextReads.get(notificationKey);
      if (existing?.readAt) continue;

      nextReads.set(notificationKey, {
        id: existing?.id ?? createId('notification-read'),
        workspaceId,
        userId: actorId,
        notificationKey,
        readAt: now,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      });
    }

    const changed = notificationKeys
      .map((notificationKey) => nextReads.get(notificationKey))
      .filter(Boolean) as NotificationRead[];

    commitState({
      ...stateRef.current,
      notificationReads: [...nextReads.values()],
    });

    if (remoteEnabled && currentUser && stateRef.current.workspace?.id) {
      queryClient.setQueryData(
        getWorkspaceNotificationReadsQueryKey(stateRef.current.workspace.id, currentUser.id),
        [...nextReads.values()],
      );
    }

    if (remoteEnabled && currentUser) {
      void enqueueRemoteOperation(() => persistNotificationReads(getSupabaseBrowserClient(), changed));
    }
  };

  const markNotificationRead = (notificationKey: string) => {
    persistNotificationReadState([notificationKey]);
  };

  const setBrowserNotificationsEnabled = async (enabled: boolean) => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserNotificationPermission('unsupported');
      notify('Este navegador não suporta notificações do sistema.', 'error');
      return;
    }

    if (enabled && window.Notification.permission !== 'granted') {
      const permission = await window.Notification.requestPermission();
      setBrowserNotificationPermission(permission);

      if (permission !== 'granted') {
        persistBrowserNotificationsPreference(state.workspace?.id ?? DEFAULT_WORKSPACE_ID, actorId, false);
        setBrowserNotificationsEnabledState(false);
        notify('Permissão do navegador negada para notificações.', 'info');
        return;
      }
    } else {
      setBrowserNotificationPermission(window.Notification.permission);
    }

    const workspaceId = state.workspace?.id ?? DEFAULT_WORKSPACE_ID;
    persistBrowserNotificationsPreference(workspaceId, actorId, enabled);
    setBrowserNotificationsEnabledState(enabled);
    notify(enabled ? 'Notificações do navegador ativadas.' : 'Notificações do navegador desativadas.', 'info');
  };

  const workspaceCurrentUser = state.users.find((user) => user.id === actorId);
  const effectiveCurrentUser =
    currentUser
      ? {
          ...(workspaceCurrentUser ?? {}),
          ...currentUser,
          avatarUrl: currentUser.avatarUrl ?? workspaceCurrentUser?.avatarUrl,
        }
      : workspaceCurrentUser ?? state.users[0] ?? null;

  const currentWorkspaceRole =
    state.memberships.find(
      (membership) => membership.workspaceId === state.workspace?.id && membership.userId === actorId && !membership.archivedAt,
    )?.role ?? null;

  const notifications = useMemo(
    () =>
      buildWorkspaceNotifications({
        state,
        currentUserId: actorId,
        currentWorkspaceRole,
        incomingInvitations,
      }),
    [actorId, currentWorkspaceRole, incomingInvitations, state],
  );

  const unreadNotificationCount = notifications.filter((item) => !item.readAt).length;

  const markAllNotificationsRead = () => {
    persistNotificationReadState(notifications.filter((item) => !item.readAt).map((item) => item.key));
  };

  useEffect(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (!browserNotificationsEnabled || browserNotificationPermission !== 'granted') return;

    const workspaceId = state.workspace?.id ?? DEFAULT_WORKSPACE_ID;
    const delivered = deliveredNotificationsRef.current;
    const unreadUndelivered = notifications.filter((item) => !item.readAt && !delivered.has(item.key));

    if (!hasInitializedBrowserNotificationsRef.current) {
      unreadUndelivered.forEach((item) => delivered.add(item.key));
      persistDeliveredNotifications(workspaceId, actorId, delivered);
      hasInitializedBrowserNotificationsRef.current = true;
      return;
    }

    if (typeof document !== 'undefined' && document.visibilityState !== 'hidden') {
      return;
    }

    unreadUndelivered.slice(0, 3).forEach((item) => {
      const notification = new window.Notification(item.title, {
        body: item.description,
        tag: item.key,
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      delivered.add(item.key);
    });

    if (unreadUndelivered.length) {
      persistDeliveredNotifications(workspaceId, actorId, delivered);
    }
  }, [
    actorId,
    browserNotificationPermission,
    browserNotificationsEnabled,
    notifications,
    state.workspace?.id,
  ]);

  const availableWorkspaces =
    remoteEnabled && remoteWorkspaceAccess.length ? remoteWorkspaceAccess : buildLocalWorkspaceAccess(state, actorId);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      currentUser: effectiveCurrentUser,
      availableWorkspaces,
      workspaceInvitations,
      incomingInvitations,
      currentWorkspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
      currentWorkspaceRole,
      currentUserId: actorId,
      isBooting,
      isRemoteSyncing,
      isWorkspaceSwitching,
      toasts,
      notifications,
      unreadNotificationCount,
      browserNotificationsEnabled,
      browserNotificationPermission,
      switchWorkspace,
      createWorkspace,
      updateWorkspace,
      deleteWorkspace,
      inviteWorkspaceMember,
      acceptWorkspaceInvitation,
      revokeWorkspaceInvitation,
      updateWorkspaceMemberRole,
      archiveWorkspaceMember,
      addClient,
      updateClient,
      archiveClient,
      addContent,
      updateContent,
      archiveContent,
      duplicateContent,
      moveContent,
      addCampaign,
      updateCampaign,
      archiveCampaign,
      addProject,
      updateProject,
      archiveProject,
      addProjectStage,
      updateProjectStage,
      archiveProjectStage,
      addProjectDeliverable,
      updateProjectDeliverable,
      archiveProjectDeliverable,
      addTask,
      updateTask,
      addResource,
      updateSettings,
      openResource,
      notify,
      dismissToast,
      markNotificationRead,
      markAllNotificationsRead,
      setBrowserNotificationsEnabled,
    }),
    [
      actorId,
      archiveCampaign,
      archiveProject,
      archiveProjectDeliverable,
      archiveProjectStage,
      archiveClient,
      archiveContent,
      archiveWorkspaceMember,
      availableWorkspaces,
      createWorkspace,
      updateWorkspace,
      deleteWorkspace,
      acceptWorkspaceInvitation,
      addCampaign,
      addProjectDeliverable,
      addProject,
      addProjectStage,
      addClient,
      addContent,
      addResource,
      addTask,
      browserNotificationPermission,
      browserNotificationsEnabled,
      currentWorkspaceRole,
      dismissToast,
      duplicateContent,
      effectiveCurrentUser,
      incomingInvitations,
      inviteWorkspaceMember,
      isBooting,
      isRemoteSyncing,
      isWorkspaceSwitching,
      markAllNotificationsRead,
      markNotificationRead,
      moveContent,
      notifications,
      notify,
      openResource,
      revokeWorkspaceInvitation,
      state,
      switchWorkspace,
      setBrowserNotificationsEnabled,
      toasts,
      unreadNotificationCount,
      updateCampaign,
      updateClient,
      updateContent,
      updateProjectDeliverable,
      updateProject,
      updateProjectStage,
      updateSettings,
      updateTask,
      updateWorkspaceMemberRole,
      workspaceInvitations,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return context;
}

