import {
  Activity,
  Campaign,
  CampaignFormValues,
  Client,
  ClientFormValues,
  Content,
  ContentFormValues,
  Project,
  ProjectDeliverable,
  ProjectDeliverableFormValues,
  ProjectFormValues,
  ProjectStage,
  ProjectStageFormValues,
  Resource,
  ResourceFormValues,
  Task,
  TaskFormValues,
  ToastTone,
  Workspace,
  WorkspaceSettings,
  WorkspaceState,
} from '../types';
import { buildWorkspaceSlug, DEFAULT_WORKSPACE_ID } from '../data/workspaceRepository';
import { CONTENT_STATUS_LABELS, createId } from '../utils/format';
import {
  validateCampaignInput,
  validateClientInput,
  validateContentInput,
  validateProjectDeliverableInput,
  validateProjectInput,
  validateProjectStageInput,
  validateResourceInput,
  validateTaskInput,
  validateWorkspaceNameInput,
} from './workspaceValidation';

export type ActivityInput = {
  type:
    | 'client_created'
    | 'client_updated'
    | 'client_archived'
    | 'content_created'
    | 'content_updated'
    | 'content_status_changed'
    | 'content_archived'
    | 'content_duplicated'
    | 'campaign_created'
    | 'campaign_updated'
    | 'campaign_archived'
    | 'project_created'
    | 'project_updated'
    | 'project_archived'
    | 'project_stage_updated'
    | 'project_deliverable_ready'
    | 'project_deliverable_approved'
    | 'task_created'
    | 'task_updated'
    | 'task_completed'
    | 'resource_added'
    | 'settings_updated';
  entityType: Activity['entityType'];
  entityId: string;
  title: string;
  description: string;
  userId?: string;
};

export type MutationResult<TResult = void> = {
  nextState: WorkspaceState;
  activity?: ActivityInput;
  notification?: {
    title: string;
    tone?: ToastTone;
  };
  result?: TResult;
};

function replaceItem<T extends { id: string }>(items: T[], itemId: string, nextItem: T) {
  return items.map((item) => (item.id === itemId ? nextItem : item));
}

function getCreateMeta(actorId: string) {
  const now = new Date().toISOString();
  return {
    createdAt: now,
    updatedAt: now,
    createdById: actorId,
    updatedById: actorId,
    version: 1,
  };
}

function getUpdateMeta(version: number | undefined, actorId: string) {
  return {
    updatedAt: new Date().toISOString(),
    updatedById: actorId,
    version: (version ?? 1) + 1,
  };
}

function getArchiveMeta(version: number | undefined, actorId: string) {
  const now = new Date().toISOString();
  return {
    updatedAt: now,
    archivedAt: now,
    updatedById: actorId,
    archivedById: actorId,
    version: (version ?? 1) + 1,
  };
}

function mapContentStatusToTaskStatus(status: Content['status']): Task['status'] {
  switch (status) {
    case 'production':
      return 'in_progress';
    case 'ready':
    case 'published':
      return 'completed';
    case 'late':
      return 'late';
    case 'archived':
      return 'canceled';
    default:
      return 'pending';
  }
}

const AUTO_CONTENT_TASK_DESCRIPTION = 'Tarefa gerada automaticamente a partir do conteudo.';
const AUTO_CONTENT_TASK_NOTES = 'Gerada automaticamente a partir do conteudo.';

function buildContentTaskTitle(title: string) {
  return `Produzir ${title}`;
}

function buildContentTaskDescription(briefing: string) {
  return briefing.trim() || AUTO_CONTENT_TASK_DESCRIPTION;
}

function buildContentTaskNotes(notes: string) {
  return notes.trim() ? `${AUTO_CONTENT_TASK_NOTES}\n\n${notes}` : AUTO_CONTENT_TASK_NOTES;
}

function syncLinkedTaskWithContent(
  tasks: Task[],
  currentContent: Content,
  nextContent: Content,
  actorId: string,
) {
  const linkedTask = tasks.find((item) => item.contentId === currentContent.id);
  if (!linkedTask) return tasks;

  const previousGeneratedTitle = buildContentTaskTitle(currentContent.title);
  const nextGeneratedTitle = buildContentTaskTitle(nextContent.title);
  const previousGeneratedDescription = buildContentTaskDescription(currentContent.briefing);
  const nextGeneratedDescription = buildContentTaskDescription(nextContent.briefing);
  const previousGeneratedNotes = buildContentTaskNotes(currentContent.notes);
  const nextGeneratedNotes = buildContentTaskNotes(nextContent.notes);

  const nextTask: Task = {
    ...linkedTask,
    clientId: nextContent.clientId,
    campaignId: nextContent.campaignId,
    assigneeId: nextContent.assigneeId,
    priority: nextContent.priority,
    deadline: nextContent.deadline,
    status: mapContentStatusToTaskStatus(nextContent.status),
    title: linkedTask.title === previousGeneratedTitle ? nextGeneratedTitle : linkedTask.title,
    description: linkedTask.description === previousGeneratedDescription ? nextGeneratedDescription : linkedTask.description,
    notes: linkedTask.notes === previousGeneratedNotes ? nextGeneratedNotes : linkedTask.notes,
  };

  const didTaskChange =
    nextTask.clientId !== linkedTask.clientId ||
    nextTask.campaignId !== linkedTask.campaignId ||
    nextTask.assigneeId !== linkedTask.assigneeId ||
    nextTask.priority !== linkedTask.priority ||
    nextTask.deadline !== linkedTask.deadline ||
    nextTask.status !== linkedTask.status ||
    nextTask.title !== linkedTask.title ||
    nextTask.description !== linkedTask.description ||
    nextTask.notes !== linkedTask.notes;

  if (!didTaskChange) return tasks;

  return replaceItem(tasks, linkedTask.id, {
    ...nextTask,
    ...getUpdateMeta(linkedTask.version, actorId),
  });
}

export function createClientMutation(state: WorkspaceState, values: ClientFormValues, actorId: string): MutationResult<string> {
  validateClientInput(values);
  const clientId = createId('client');
  const nextClient: Client = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: clientId,
    ...values,
    ...getCreateMeta(actorId),
  };

  return {
    nextState: {
      ...state,
      clients: [nextClient, ...state.clients],
    },
    activity: {
      type: 'client_created',
      entityType: 'client',
      entityId: clientId,
      title: 'Cliente criado',
      description: `${values.name} entrou no workspace.`,
      userId: actorId,
    },
    notification: { title: 'Cliente criado com sucesso' },
    result: clientId,
  };
}

export function updateClientMutation(state: WorkspaceState, clientId: string, values: ClientFormValues, actorId: string): MutationResult {
  validateClientInput(values);
  const currentClient = state.clients.find((item) => item.id === clientId);
  if (!currentClient) return { nextState: state };

  return {
    nextState: {
      ...state,
      clients: replaceItem(state.clients, clientId, {
        ...currentClient,
        ...values,
        ...getUpdateMeta(currentClient.version, actorId),
      }),
    },
    activity: {
      type: 'client_updated',
      entityType: 'client',
      entityId: clientId,
      title: 'Cliente atualizado',
      description: `${values.name} teve dados atualizados.`,
      userId: actorId,
    },
    notification: { title: 'Cliente atualizado' },
  };
}

export function archiveClientMutation(state: WorkspaceState, clientId: string, actorId: string): MutationResult {
  const currentClient = state.clients.find((item) => item.id === clientId);
  if (!currentClient) return { nextState: state };

  return {
    nextState: {
      ...state,
      clients: replaceItem(state.clients, clientId, {
        ...currentClient,
        status: 'archived',
        ...getArchiveMeta(currentClient.version, actorId),
      }),
    },
    activity: {
      type: 'client_archived',
      entityType: 'client',
      entityId: clientId,
      title: 'Cliente arquivado',
      description: `${currentClient.name} foi arquivado da operação ativa.`,
      userId: actorId,
    },
    notification: { title: 'Cliente arquivado', tone: 'info' },
  };
}

export function createContentMutation(state: WorkspaceState, values: ContentFormValues, actorId: string): MutationResult<string> {
  validateContentInput(state, values);
  const contentId = createId('content');
  const taskId = createId('task');
  const meta = getCreateMeta(actorId);
  const nextContent: Content = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: contentId,
    ...values,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
    createdById: meta.createdById,
    updatedById: meta.updatedById,
    version: meta.version,
  };
  const nextTaskValues: TaskFormValues = {
    title: buildContentTaskTitle(values.title),
    clientId: values.clientId,
    contentId,
    campaignId: values.campaignId,
    description: buildContentTaskDescription(values.briefing),
    assigneeId: values.assigneeId,
    priority: values.priority,
    deadline: values.deadline,
    status: mapContentStatusToTaskStatus(values.status),
    notes: buildContentTaskNotes(values.notes),
  };
  validateTaskInput(
    {
      ...state,
      contents: [nextContent, ...state.contents],
    },
    nextTaskValues,
  );
  const nextTask: Task = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: taskId,
    ...nextTaskValues,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
    createdById: meta.createdById,
    updatedById: meta.updatedById,
    version: meta.version,
  };

  return {
    nextState: {
      ...state,
      contents: [nextContent, ...state.contents],
      tasks: [nextTask, ...state.tasks],
    },
    activity: {
      type: 'content_created',
      entityType: 'content',
      entityId: contentId,
      title: 'Conteúdo criado',
      description: `${values.title} entrou na fila de produção.`,
      userId: actorId,
    },
    notification: { title: 'Conteúdo criado com sucesso' },
    result: contentId,
  };
}

export function updateContentMutation(state: WorkspaceState, contentId: string, values: ContentFormValues, actorId: string): MutationResult {
  validateContentInput(state, values);
  const currentContent = state.contents.find((item) => item.id === contentId);
  if (!currentContent) return { nextState: state };
  const didStatusChange = currentContent.status !== values.status;
  const nextContent: Content = {
    ...currentContent,
    ...values,
    ...getUpdateMeta(currentContent.version, actorId),
  };

  return {
    nextState: {
      ...state,
      contents: replaceItem(state.contents, contentId, nextContent),
      tasks: syncLinkedTaskWithContent(state.tasks, currentContent, nextContent, actorId),
    },
    activity: {
      type: didStatusChange ? 'content_status_changed' : 'content_updated',
      entityType: 'content',
      entityId: contentId,
      title: didStatusChange ? 'Status alterado' : 'Conteúdo atualizado',
      description: didStatusChange
        ? `${values.title} mudou para ${CONTENT_STATUS_LABELS[values.status]}.`
        : `${values.title} recebeu atualizações.`,
      userId: actorId,
    },
    notification: {
      title: didStatusChange ? 'Status do conteúdo atualizado' : 'Conteúdo atualizado',
    },
  };
}

export function archiveContentMutation(state: WorkspaceState, contentId: string, actorId: string): MutationResult {
  const currentContent = state.contents.find((item) => item.id === contentId);
  if (!currentContent) return { nextState: state };
  const nextContent: Content = {
    ...currentContent,
    status: 'archived',
    ...getArchiveMeta(currentContent.version, actorId),
  };

  return {
    nextState: {
      ...state,
      contents: replaceItem(state.contents, contentId, nextContent),
      tasks: syncLinkedTaskWithContent(state.tasks, currentContent, nextContent, actorId),
    },
    activity: {
      type: 'content_archived',
      entityType: 'content',
      entityId: contentId,
      title: 'Conteúdo arquivado',
      description: `${currentContent.title} saiu da operação ativa.`,
      userId: actorId,
    },
    notification: { title: 'Conteúdo arquivado', tone: 'info' },
  };
}

export function duplicateContentMutation(state: WorkspaceState, contentId: string, actorId: string): MutationResult<string | undefined> {
  const currentContent = state.contents.find((item) => item.id === contentId);
  if (!currentContent) return { nextState: state, result: undefined };
  const nextId = createId('content');
  const meta = getCreateMeta(actorId);

  return {
    nextState: {
      ...state,
      contents: [
        {
          ...currentContent,
          id: nextId,
          title: `${currentContent.title} (cópia)`,
          status: 'idea',
          createdAt: meta.createdAt,
          updatedAt: meta.updatedAt,
          createdById: meta.createdById,
          updatedById: meta.updatedById,
          version: meta.version,
          archivedAt: undefined,
          archivedById: undefined,
        },
        ...state.contents,
      ],
    },
    activity: {
      type: 'content_duplicated',
      entityType: 'content',
      entityId: nextId,
      title: 'Conteúdo duplicado',
      description: `${currentContent.title} foi duplicado para reaproveitamento.`,
      userId: actorId,
    },
    notification: { title: 'Conteúdo duplicado' },
    result: nextId,
  };
}

export function moveContentMutation(state: WorkspaceState, contentId: string, publishDate: string, actorId: string): MutationResult {
  const currentContent = state.contents.find((item) => item.id === contentId);
  if (!currentContent) return { nextState: state };

  return {
    nextState: {
      ...state,
      contents: replaceItem(state.contents, contentId, {
        ...currentContent,
        publishDate,
        ...getUpdateMeta(currentContent.version, actorId),
      }),
    },
    activity: {
      type: 'content_updated',
      entityType: 'content',
      entityId: contentId,
      title: 'Conteúdo reagendado',
      description: `${currentContent.title} foi movido no calendário editorial.`,
      userId: actorId,
    },
    notification: { title: 'Conteúdo reagendado' },
  };
}

export function createCampaignMutation(state: WorkspaceState, values: CampaignFormValues, actorId: string): MutationResult<string> {
  validateCampaignInput(state, values);
  const campaignId = createId('campaign');
  const nextCampaign: Campaign = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: campaignId,
    ...values,
    ...getCreateMeta(actorId),
  };

  return {
    nextState: {
      ...state,
      campaigns: [nextCampaign, ...state.campaigns],
    },
    activity: {
      type: 'campaign_created',
      entityType: 'campaign',
      entityId: campaignId,
      title: 'Campanha criada',
      description: `${values.name} foi adicionada ao planejamento.`,
      userId: actorId,
    },
    notification: { title: 'Campanha criada' },
    result: campaignId,
  };
}

export function updateCampaignMutation(state: WorkspaceState, campaignId: string, values: CampaignFormValues, actorId: string): MutationResult {
  validateCampaignInput(state, values);
  const currentCampaign = state.campaigns.find((item) => item.id === campaignId);
  if (!currentCampaign) return { nextState: state };

  return {
    nextState: {
      ...state,
      campaigns: replaceItem(state.campaigns, campaignId, {
        ...currentCampaign,
        ...values,
        ...getUpdateMeta(currentCampaign.version, actorId),
      }),
    },
    activity: {
      type: 'campaign_updated',
      entityType: 'campaign',
      entityId: campaignId,
      title: 'Campanha atualizada',
      description: `${values.name} teve dados revisados.`,
      userId: actorId,
    },
    notification: { title: 'Campanha atualizada' },
  };
}

export function archiveCampaignMutation(state: WorkspaceState, campaignId: string, actorId: string): MutationResult {
  const currentCampaign = state.campaigns.find((item) => item.id === campaignId);
  if (!currentCampaign) return { nextState: state };

  return {
    nextState: {
      ...state,
      campaigns: replaceItem(state.campaigns, campaignId, {
        ...currentCampaign,
        status: 'archived',
        ...getArchiveMeta(currentCampaign.version, actorId),
      }),
    },
    activity: {
      type: 'campaign_archived',
      entityType: 'campaign',
      entityId: campaignId,
      title: 'Campanha arquivada',
      description: `${currentCampaign.name} foi arquivada.`,
      userId: actorId,
    },
    notification: { title: 'Campanha arquivada', tone: 'info' },
  };
}

export function createProjectMutation(state: WorkspaceState, values: ProjectFormValues, actorId: string): MutationResult<string> {
  validateProjectInput(state, values);
  const projectId = createId('project');
  const nextProject: Project = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: projectId,
    ...values,
    ...getCreateMeta(actorId),
  };

  return {
    nextState: {
      ...state,
      projects: [nextProject, ...state.projects],
    },
    activity: {
      type: 'project_created',
      entityType: 'project',
      entityId: projectId,
      title: 'Projeto criado',
      description: `${values.name} entrou no pipeline audiovisual.`,
      userId: actorId,
    },
    notification: { title: 'Projeto criado' },
    result: projectId,
  };
}

export function updateProjectMutation(state: WorkspaceState, projectId: string, values: ProjectFormValues, actorId: string): MutationResult {
  validateProjectInput(state, values);
  const currentProject = state.projects.find((item) => item.id === projectId);
  if (!currentProject) return { nextState: state };

  return {
    nextState: {
      ...state,
      projects: replaceItem(state.projects, projectId, {
        ...currentProject,
        ...values,
        ...getUpdateMeta(currentProject.version, actorId),
      }),
    },
    activity: {
      type: 'project_updated',
      entityType: 'project',
      entityId: projectId,
      title: 'Projeto atualizado',
      description: `${values.name} teve briefing, prazo ou status revisado.`,
      userId: actorId,
    },
    notification: { title: 'Projeto atualizado' },
  };
}

export function archiveProjectMutation(state: WorkspaceState, projectId: string, actorId: string): MutationResult {
  const currentProject = state.projects.find((item) => item.id === projectId);
  if (!currentProject) return { nextState: state };

  return {
    nextState: {
      ...state,
      projects: replaceItem(state.projects, projectId, {
        ...currentProject,
        status: 'archived',
        ...getArchiveMeta(currentProject.version, actorId),
      }),
    },
    activity: {
      type: 'project_archived',
      entityType: 'project',
      entityId: projectId,
      title: 'Projeto arquivado',
      description: `${currentProject.name} saiu da operação ativa.`,
      userId: actorId,
    },
    notification: { title: 'Projeto arquivado', tone: 'info' },
  };
}

export function createProjectStageMutation(
  state: WorkspaceState,
  values: ProjectStageFormValues,
  actorId: string,
): MutationResult<string> {
  validateProjectStageInput(state, values);
  const stageId = createId('project-stage');
  const nextStage: ProjectStage = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: stageId,
    ...values,
    ...getCreateMeta(actorId),
  };

  return {
    nextState: {
      ...state,
      projectStages: [nextStage, ...state.projectStages],
    },
    activity: {
      type: 'project_stage_updated',
      entityType: 'project_stage',
      entityId: stageId,
      title: 'Etapa registrada',
      description: `${values.name} foi adicionada ao pipeline do projeto.`,
      userId: actorId,
    },
    notification: { title: 'Etapa criada' },
    result: stageId,
  };
}

export function updateProjectStageMutation(
  state: WorkspaceState,
  stageId: string,
  values: ProjectStageFormValues,
  actorId: string,
): MutationResult {
  validateProjectStageInput(state, values);
  const currentStage = state.projectStages.find((item) => item.id === stageId);
  if (!currentStage) return { nextState: state };

  return {
    nextState: {
      ...state,
      projectStages: replaceItem(state.projectStages, stageId, {
        ...currentStage,
        ...values,
        ...getUpdateMeta(currentStage.version, actorId),
      }),
    },
    activity: {
      type: 'project_stage_updated',
      entityType: 'project_stage',
      entityId: stageId,
      title: 'Etapa atualizada',
      description: `${values.name} teve status, prazo ou responsável revisado.`,
      userId: actorId,
    },
    notification: { title: 'Etapa atualizada' },
  };
}

export function archiveProjectStageMutation(state: WorkspaceState, stageId: string, actorId: string): MutationResult {
  const currentStage = state.projectStages.find((item) => item.id === stageId);
  if (!currentStage) return { nextState: state };

  return {
    nextState: {
      ...state,
      projectStages: replaceItem(state.projectStages, stageId, {
        ...currentStage,
        ...getArchiveMeta(currentStage.version, actorId),
      }),
    },
    activity: {
      type: 'project_stage_updated',
      entityType: 'project_stage',
      entityId: stageId,
      title: 'Etapa arquivada',
      description: `${currentStage.name} saiu do fluxo ativo do projeto.`,
      userId: actorId,
    },
    notification: { title: 'Etapa arquivada', tone: 'info' },
  };
}

export function createProjectDeliverableMutation(
  state: WorkspaceState,
  values: ProjectDeliverableFormValues,
  actorId: string,
): MutationResult<string> {
  validateProjectDeliverableInput(state, values);
  const deliverableId = createId('project-deliverable');
  const nextDeliverable: ProjectDeliverable = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: deliverableId,
    ...values,
    ...getCreateMeta(actorId),
  };

  return {
    nextState: {
      ...state,
      projectDeliverables: [nextDeliverable, ...state.projectDeliverables],
    },
    activity: {
      type: values.status === 'approved' ? 'project_deliverable_approved' : 'project_deliverable_ready',
      entityType: 'project_deliverable',
      entityId: deliverableId,
      title: values.status === 'approved' ? 'Entregável aprovado' : 'Entregável registrado',
      description: `${values.name} entrou na fila de revisão e entrega.`,
      userId: actorId,
    },
    notification: { title: 'Entregável criado' },
    result: deliverableId,
  };
}

export function updateProjectDeliverableMutation(
  state: WorkspaceState,
  deliverableId: string,
  values: ProjectDeliverableFormValues,
  actorId: string,
): MutationResult {
  validateProjectDeliverableInput(state, values);
  const currentDeliverable = state.projectDeliverables.find((item) => item.id === deliverableId);
  if (!currentDeliverable) return { nextState: state };

  const nextActivityType = values.status === 'approved' ? 'project_deliverable_approved' : 'project_deliverable_ready';
  const nextTitle = values.status === 'approved' ? 'Entregável aprovado' : 'Entregável atualizado';

  return {
    nextState: {
      ...state,
      projectDeliverables: replaceItem(state.projectDeliverables, deliverableId, {
        ...currentDeliverable,
        ...values,
        ...getUpdateMeta(currentDeliverable.version, actorId),
      }),
    },
    activity: {
      type: nextActivityType,
      entityType: 'project_deliverable',
      entityId: deliverableId,
      title: nextTitle,
      description: `${values.name} teve versão, prazo ou status revisado.`,
      userId: actorId,
    },
    notification: { title: nextTitle },
  };
}

export function archiveProjectDeliverableMutation(
  state: WorkspaceState,
  deliverableId: string,
  actorId: string,
): MutationResult {
  const currentDeliverable = state.projectDeliverables.find((item) => item.id === deliverableId);
  if (!currentDeliverable) return { nextState: state };

  return {
    nextState: {
      ...state,
      projectDeliverables: replaceItem(state.projectDeliverables, deliverableId, {
        ...currentDeliverable,
        ...getArchiveMeta(currentDeliverable.version, actorId),
      }),
    },
    activity: {
      type: 'project_deliverable_ready',
      entityType: 'project_deliverable',
      entityId: deliverableId,
      title: 'Entregável arquivado',
      description: `${currentDeliverable.name} saiu da fila ativa de entregas.`,
      userId: actorId,
    },
    notification: { title: 'Entregável arquivado', tone: 'info' },
  };
}

export function createTaskMutation(state: WorkspaceState, values: TaskFormValues, actorId: string): MutationResult<string> {
  validateTaskInput(state, values);
  const taskId = createId('task');
  const meta = getCreateMeta(actorId);
  const nextTask: Task = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: taskId,
    ...values,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
    createdById: meta.createdById,
    updatedById: meta.updatedById,
    version: meta.version,
  };

  return {
    nextState: {
      ...state,
      tasks: [nextTask, ...state.tasks],
    },
    activity: {
      type: 'task_created',
      entityType: 'task',
      entityId: taskId,
      title: 'Tarefa criada',
      description: `${values.title} entrou na fila de demandas.`,
      userId: actorId,
    },
    notification: { title: 'Tarefa criada' },
    result: taskId,
  };
}

export function updateTaskMutation(state: WorkspaceState, taskId: string, values: TaskFormValues, actorId: string): MutationResult {
  validateTaskInput(state, values);
  const currentTask = state.tasks.find((item) => item.id === taskId);
  if (!currentTask) return { nextState: state };
  const wasCompleted = currentTask.status === 'completed';
  const isNowCompleted = values.status === 'completed';

  return {
    nextState: {
      ...state,
      tasks: replaceItem(state.tasks, taskId, {
        ...currentTask,
        ...values,
        ...getUpdateMeta(currentTask.version, actorId),
      }),
    },
    activity: {
      type: !wasCompleted && isNowCompleted ? 'task_completed' : 'task_updated',
      entityType: 'task',
      entityId: taskId,
      title: !wasCompleted && isNowCompleted ? 'Tarefa concluída' : 'Tarefa atualizada',
      description: !wasCompleted && isNowCompleted ? `${values.title} foi concluída.` : `${values.title} recebeu alterações.`,
      userId: actorId,
    },
    notification: {
      title: !wasCompleted && isNowCompleted ? 'Tarefa concluída' : 'Tarefa atualizada',
    },
  };
}

export function createResourceMutation(
  state: WorkspaceState,
  values: ResourceFormValues,
  actorId: string,
  resourceId = createId('resource'),
): MutationResult<string> {
  validateResourceInput(state, values);
  const meta = getCreateMeta(actorId);
  const { uploadFile, ...persistableValues } = values;
  const nextResource: Resource = {
    workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
    id: resourceId,
    ...persistableValues,
    createdAt: meta.createdAt,
    updatedAt: meta.updatedAt,
    createdById: meta.createdById,
    updatedById: meta.updatedById,
    version: meta.version,
    addedById: persistableValues.addedById ?? actorId,
  };

  return {
    nextState: {
      ...state,
      resources: [nextResource, ...state.resources],
    },
    activity: {
      type: 'resource_added',
      entityType: 'resource',
      entityId: resourceId,
      title: 'Material vinculado',
      description: `${persistableValues.name} foi salvo em arquivos e referências.`,
      userId: actorId,
    },
    notification: { title: 'Arquivo ou link adicionado' },
    result: resourceId,
  };
}

export function updateSettingsMutation(state: WorkspaceState, values: WorkspaceSettings, actorId: string): MutationResult {
  return {
    nextState: {
      ...state,
      settings: values,
    },
    activity: {
      type: 'settings_updated',
      entityType: 'workspace',
      entityId: 'workspace-settings',
      title: 'Preferências atualizadas',
      description: 'Configurações do workspace foram salvas.',
      userId: actorId,
    },
    notification: { title: 'Configurações salvas' },
  };
}

export function updateWorkspaceMutation(state: WorkspaceState, name: string, actorId: string): MutationResult<Workspace | undefined> {
  validateWorkspaceNameInput(name);
  const currentWorkspace = state.workspace;
  if (!currentWorkspace) {
    return { nextState: state, result: undefined };
  }

  const trimmedName = name.trim();
  const nextWorkspace: Workspace = {
    ...currentWorkspace,
    name: trimmedName,
    slug: buildWorkspaceSlug(trimmedName),
    updatedAt: new Date().toISOString(),
    updatedById: actorId,
  };

  return {
    nextState: {
      ...state,
      workspace: nextWorkspace,
    },
    activity: {
      type: 'settings_updated',
      entityType: 'workspace',
      entityId: currentWorkspace.id,
      title: 'Workspace atualizado',
      description: `${trimmedName} teve identidade revisada.`,
      userId: actorId,
    },
    notification: { title: 'Workspace atualizado' },
    result: nextWorkspace,
  };
}
