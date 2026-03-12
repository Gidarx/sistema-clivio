import React, { createContext, startTransition, useContext, useEffect, useMemo, useState } from 'react';
import { mockWorkspace } from '../mockData';
import {
  Activity,
  CampaignFormValues,
  ClientFormValues,
  ContentFormValues,
  ResourceFormValues,
  TaskFormValues,
  Toast,
  ToastTone,
  WorkspaceSettings,
  WorkspaceState,
} from '../types';
import { CONTENT_STATUS_LABELS, createId } from '../utils/format';

type ActivityInput = Omit<Activity, 'id' | 'createdAt' | 'userId'> & {
  userId?: string;
};

type AppContextValue = {
  state: WorkspaceState;
  isBooting: boolean;
  toasts: Toast[];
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
  addTask: (values: TaskFormValues) => string;
  updateTask: (taskId: string, values: TaskFormValues) => void;
  addResource: (values: ResourceFormValues) => string;
  updateSettings: (values: WorkspaceSettings) => void;
  notify: (title: string, tone?: ToastTone) => void;
  dismissToast: (toastId: string) => void;
};

const STORAGE_KEY = 'crextio-operational-workspace-v1';
const CURRENT_USER_ID = 'user-1';
const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): WorkspaceState {
  if (typeof window === 'undefined') {
    return mockWorkspace;
  }

  const rawState = window.localStorage.getItem(STORAGE_KEY);
  if (!rawState) {
    return mockWorkspace;
  }

  try {
    return JSON.parse(rawState) as WorkspaceState;
  } catch {
    return mockWorkspace;
  }
}

function withActivity(state: WorkspaceState, payload?: ActivityInput): WorkspaceState {
  if (!payload) return state;
  const entry: Activity = {
    id: createId('activity'),
    createdAt: new Date().toISOString(),
    userId: payload.userId ?? CURRENT_USER_ID,
    ...payload,
  };
  return {
    ...state,
    activities: [entry, ...state.activities].slice(0, 120),
  };
}

function replaceItem<T extends { id: string }>(items: T[], itemId: string, nextItem: T) {
  return items.map((item) => (item.id === itemId ? nextItem : item));
}

export function AppProvider({ children }: React.PropsWithChildren) {
  const [state, setState] = useState<WorkspaceState>(() => loadInitialState());
  const [isBooting, setIsBooting] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsBooting(false), 180);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (isBooting || typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [isBooting, state]);

  const dismissToast = (toastId: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== toastId));
  };

  const notify = (title: string, tone: ToastTone = 'success') => {
    const toastId = createId('toast');
    setToasts((current) => [...current, { id: toastId, title, tone }]);
    window.setTimeout(() => dismissToast(toastId), 2800);
  };

  const applyUpdate = (updater: (current: WorkspaceState) => WorkspaceState, activity?: ActivityInput) => {
    startTransition(() => {
      setState((current) => withActivity(updater(current), activity));
    });
  };

  const addClient = (values: ClientFormValues) => {
    const clientId = createId('client');
    applyUpdate(
      (current) => ({
        ...current,
        clients: [{ id: clientId, ...values }, ...current.clients],
      }),
      {
        type: 'client_created',
        entityType: 'client',
        entityId: clientId,
        title: 'Cliente criado',
        description: `${values.name} entrou no workspace.`,
      },
    );
    notify('Cliente criado com sucesso');
    return clientId;
  };

  const updateClient = (clientId: string, values: ClientFormValues) => {
    applyUpdate(
      (current) => ({
        ...current,
        clients: replaceItem(current.clients, clientId, { id: clientId, ...values }),
      }),
      {
        type: 'client_updated',
        entityType: 'client',
        entityId: clientId,
        title: 'Cliente atualizado',
        description: `${values.name} teve dados atualizados.`,
      },
    );
    notify('Cliente atualizado');
  };

  const archiveClient = (clientId: string) => {
    const client = state.clients.find((item) => item.id === clientId);
    if (!client) return;
    applyUpdate(
      (current) => ({
        ...current,
        clients: replaceItem(current.clients, clientId, { ...client, status: 'archived' }),
      }),
      {
        type: 'client_archived',
        entityType: 'client',
        entityId: clientId,
        title: 'Cliente arquivado',
        description: `${client.name} foi arquivado da operacao ativa.`,
      },
    );
    notify('Cliente arquivado', 'info');
  };

  const addContent = (values: ContentFormValues) => {
    const contentId = createId('content');
    const now = new Date().toISOString();
    applyUpdate(
      (current) => ({
        ...current,
        contents: [{ id: contentId, createdAt: now, updatedAt: now, ...values }, ...current.contents],
      }),
      {
        type: 'content_created',
        entityType: 'content',
        entityId: contentId,
        title: 'Conteudo criado',
        description: `${values.title} entrou na fila de producao.`,
      },
    );
    notify('Conteudo criado com sucesso');
    return contentId;
  };

  const updateContent = (contentId: string, values: ContentFormValues) => {
    const currentContent = state.contents.find((item) => item.id === contentId);
    if (!currentContent) return;
    const didStatusChange = currentContent.status !== values.status;
    applyUpdate(
      (current) => ({
        ...current,
        contents: replaceItem(current.contents, contentId, {
          id: contentId,
          createdAt: currentContent.createdAt,
          updatedAt: new Date().toISOString(),
          ...values,
        }),
      }),
      {
        type: didStatusChange ? 'content_status_changed' : 'content_updated',
        entityType: 'content',
        entityId: contentId,
        title: didStatusChange ? 'Status alterado' : 'Conteudo atualizado',
        description: didStatusChange
          ? `${values.title} mudou para ${CONTENT_STATUS_LABELS[values.status]}.`
          : `${values.title} recebeu atualizacoes.`,
      },
    );
    notify(didStatusChange ? 'Status do conteudo atualizado' : 'Conteudo atualizado');
  };

  const archiveContent = (contentId: string) => {
    const currentContent = state.contents.find((item) => item.id === contentId);
    if (!currentContent) return;
    applyUpdate(
      (current) => ({
        ...current,
        contents: replaceItem(current.contents, contentId, {
          ...currentContent,
          status: 'archived',
          updatedAt: new Date().toISOString(),
        }),
      }),
      {
        type: 'content_archived',
        entityType: 'content',
        entityId: contentId,
        title: 'Conteudo arquivado',
        description: `${currentContent.title} saiu da operacao ativa.`,
      },
    );
    notify('Conteudo arquivado', 'info');
  };

  const duplicateContent = (contentId: string) => {
    const currentContent = state.contents.find((item) => item.id === contentId);
    if (!currentContent) return undefined;
    const nextId = createId('content');
    const now = new Date().toISOString();
    applyUpdate(
      (current) => ({
        ...current,
        contents: [
          {
            ...currentContent,
            id: nextId,
            title: `${currentContent.title} (copia)`,
            status: 'idea',
            deadline: currentContent.deadline,
            publishDate: currentContent.publishDate,
            createdAt: now,
            updatedAt: now,
          },
          ...current.contents,
        ],
      }),
      {
        type: 'content_duplicated',
        entityType: 'content',
        entityId: nextId,
        title: 'Conteudo duplicado',
        description: `${currentContent.title} foi duplicado para reaproveitamento.`,
      },
    );
    notify('Conteudo duplicado');
    return nextId;
  };

  const moveContent = (contentId: string, publishDate: string) => {
    const currentContent = state.contents.find((item) => item.id === contentId);
    if (!currentContent) return;
    applyUpdate(
      (current) => ({
        ...current,
        contents: replaceItem(current.contents, contentId, {
          ...currentContent,
          publishDate,
          updatedAt: new Date().toISOString(),
        }),
      }),
      {
        type: 'content_updated',
        entityType: 'content',
        entityId: contentId,
        title: 'Conteudo reagendado',
        description: `${currentContent.title} foi movido no calendario editorial.`,
      },
    );
    notify('Conteudo reagendado');
  };

  const addCampaign = (values: CampaignFormValues) => {
    const campaignId = createId('campaign');
    applyUpdate(
      (current) => ({
        ...current,
        campaigns: [{ id: campaignId, ...values }, ...current.campaigns],
      }),
      {
        type: 'campaign_created',
        entityType: 'campaign',
        entityId: campaignId,
        title: 'Campanha criada',
        description: `${values.name} foi adicionada ao planejamento.`,
      },
    );
    notify('Campanha criada');
    return campaignId;
  };

  const updateCampaign = (campaignId: string, values: CampaignFormValues) => {
    applyUpdate(
      (current) => ({
        ...current,
        campaigns: replaceItem(current.campaigns, campaignId, { id: campaignId, ...values }),
      }),
      {
        type: 'campaign_updated',
        entityType: 'campaign',
        entityId: campaignId,
        title: 'Campanha atualizada',
        description: `${values.name} teve dados revisados.`,
      },
    );
    notify('Campanha atualizada');
  };

  const archiveCampaign = (campaignId: string) => {
    const campaign = state.campaigns.find((item) => item.id === campaignId);
    if (!campaign) return;
    applyUpdate(
      (current) => ({
        ...current,
        campaigns: replaceItem(current.campaigns, campaignId, { ...campaign, status: 'archived' }),
      }),
      {
        type: 'campaign_archived',
        entityType: 'campaign',
        entityId: campaignId,
        title: 'Campanha arquivada',
        description: `${campaign.name} foi arquivada.`,
      },
    );
    notify('Campanha arquivada', 'info');
  };

  const addTask = (values: TaskFormValues) => {
    const taskId = createId('task');
    applyUpdate(
      (current) => ({
        ...current,
        tasks: [{ id: taskId, createdAt: new Date().toISOString(), ...values }, ...current.tasks],
      }),
      {
        type: 'task_created',
        entityType: 'task',
        entityId: taskId,
        title: 'Tarefa criada',
        description: `${values.title} entrou na fila de demandas.`,
      },
    );
    notify('Tarefa criada');
    return taskId;
  };

  const updateTask = (taskId: string, values: TaskFormValues) => {
    const currentTask = state.tasks.find((item) => item.id === taskId);
    if (!currentTask) return;
    const wasCompleted = currentTask.status === 'completed';
    const isNowCompleted = values.status === 'completed';
    applyUpdate(
      (current) => ({
        ...current,
        tasks: replaceItem(current.tasks, taskId, {
          id: taskId,
          createdAt: currentTask.createdAt,
          ...values,
        }),
      }),
      {
        type: !wasCompleted && isNowCompleted ? 'task_completed' : 'task_updated',
        entityType: 'task',
        entityId: taskId,
        title: !wasCompleted && isNowCompleted ? 'Tarefa concluida' : 'Tarefa atualizada',
        description: !wasCompleted && isNowCompleted ? `${values.title} foi concluida.` : `${values.title} recebeu alteracoes.`,
      },
    );
    notify(!wasCompleted && isNowCompleted ? 'Tarefa concluida' : 'Tarefa atualizada');
  };

  const addResource = (values: ResourceFormValues) => {
    const resourceId = createId('resource');
    applyUpdate(
      (current) => ({
        ...current,
        resources: [{ id: resourceId, createdAt: new Date().toISOString(), ...values }, ...current.resources],
      }),
      {
        type: 'resource_added',
        entityType: 'resource',
        entityId: resourceId,
        title: 'Material vinculado',
        description: `${values.name} foi salvo em arquivos e referencias.`,
      },
    );
    notify('Arquivo ou link adicionado');
    return resourceId;
  };

  const updateSettings = (values: WorkspaceSettings) => {
    applyUpdate(
      (current) => ({
        ...current,
        settings: values,
      }),
      {
        type: 'settings_updated',
        entityType: 'client',
        entityId: 'workspace-settings',
        title: 'Preferencias atualizadas',
        description: 'Configuracoes do workspace foram salvas.',
      },
    );
    notify('Configuracoes salvas');
  };

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      isBooting,
      toasts,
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
      addTask,
      updateTask,
      addResource,
      updateSettings,
      notify,
      dismissToast,
    }),
    [isBooting, state, toasts],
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
