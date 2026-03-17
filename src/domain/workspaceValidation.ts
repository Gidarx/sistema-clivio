import {
  CampaignFormValues,
  ClientFormValues,
  ContentFormValues,
  PriorityLevel,
  ProjectDeliverableFormValues,
  ProjectFormValues,
  ProjectStageFormValues,
  ResourceFormValues,
  TaskFormValues,
  WorkspaceState,
} from '../types';

export class WorkspaceValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WorkspaceValidationError';
  }
}

function assertRequired(value: string | undefined, label: string) {
  if (!value?.trim()) {
    throw new WorkspaceValidationError(`${label} \u00e9 obrigat\u00f3rio.`);
  }
}

function assertDate(value: string | undefined, label: string) {
  if (!value || Number.isNaN(new Date(value).getTime())) {
    throw new WorkspaceValidationError(`${label} precisa ser uma data v\u00e1lida.`);
  }
}

function assertEmail(value: string | undefined, label: string) {
  assertRequired(value, label);
  if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new WorkspaceValidationError(`${label} precisa ser um email v\u00e1lido.`);
  }
}

function assertUrlOrPath(value: string | undefined, label: string) {
  assertRequired(value, label);
  if (!value) return;
  const looksLikeUrl = /^(https?:\/\/|mailto:|tel:)/i.test(value);
  const looksLikePath = /^(\/|[a-zA-Z]:\\|\.\/|\.\.\/)/.test(value);
  if (!looksLikeUrl && !looksLikePath) {
    throw new WorkspaceValidationError(`${label} precisa ser uma URL ou caminho v\u00e1lido.`);
  }
}

function assertPriority(priority: PriorityLevel) {
  if (!['low', 'medium', 'high', 'urgent'].includes(priority)) {
    throw new WorkspaceValidationError('Prioridade inv\u00e1lida.');
  }
}

function assertEntityExists(exists: boolean, label: string) {
  if (!exists) {
    throw new WorkspaceValidationError(`${label} vinculado n\u00e3o existe.`);
  }
}

export function validateClientInput(values: ClientFormValues) {
  assertRequired(values.name, 'Nome da marca');
  assertRequired(values.niche, 'Nicho');
  assertRequired(values.plan, 'Plano contratado');
  assertRequired(values.primaryContact, 'Contato principal');
  assertEmail(values.email, 'Email');
  assertDate(values.startDate, 'Data de entrada');
  if (values.nextDelivery) assertDate(values.nextDelivery, 'Pr\u00f3xima entrega');
  if (values.monthlyContentQuota < 0) {
    throw new WorkspaceValidationError('Quota mensal n\u00e3o pode ser negativa.');
  }
}

export function validateCampaignInput(state: WorkspaceState, values: CampaignFormValues) {
  assertRequired(values.name, 'Nome da campanha');
  assertRequired(values.clientId, 'Cliente');
  assertEntityExists(state.clients.some((client) => client.id === values.clientId), 'Cliente');
  assertDate(values.startDate, 'In\u00edcio');
  assertDate(values.endDate, 'Fim');
  if (new Date(values.endDate).getTime() < new Date(values.startDate).getTime()) {
    throw new WorkspaceValidationError('Fim da campanha n\u00e3o pode ser anterior ao in\u00edcio.');
  }
  if (values.assigneeId) {
    assertEntityExists(state.users.some((user) => user.id === values.assigneeId), 'Respons\u00e1vel');
  }
}

export function validateContentInput(state: WorkspaceState, values: ContentFormValues) {
  assertRequired(values.title, 'T\u00edtulo');
  assertRequired(values.clientId, 'Cliente');
  assertRequired(values.type, 'Tipo');
  assertRequired(values.channel, 'Canal');
  assertRequired(values.format, 'Formato');
  assertRequired(values.briefing, 'Briefing');
  assertDate(values.deadline, 'Prazo');
  if (values.publishDate) assertDate(values.publishDate, 'Data prevista');
  assertPriority(values.priority);
  assertEntityExists(state.clients.some((client) => client.id === values.clientId), 'Cliente');

  if (values.campaignId) {
    const campaign = state.campaigns.find((item) => item.id === values.campaignId);
    assertEntityExists(Boolean(campaign), 'Campanha');
    if (campaign && campaign.clientId !== values.clientId) {
      throw new WorkspaceValidationError('Campanha e cliente do conte\u00fado precisam combinar.');
    }
  }

  if (values.assigneeId) {
    assertEntityExists(state.users.some((user) => user.id === values.assigneeId), 'Respons\u00e1vel');
  }
}

export function validateProjectInput(state: WorkspaceState, values: ProjectFormValues) {
  assertRequired(values.name, 'Nome do projeto');
  assertRequired(values.clientId, 'Cliente');
  assertRequired(values.type, 'Tipo de projeto');
  assertDate(values.startDate, 'In\u00edcio');
  assertEntityExists(state.clients.some((client) => client.id === values.clientId), 'Cliente');

  if (values.endDate) {
    assertDate(values.endDate, 'Fim');
    if (new Date(values.endDate).getTime() < new Date(values.startDate).getTime()) {
      throw new WorkspaceValidationError('Fim do projeto n\u00e3o pode ser anterior ao in\u00edcio.');
    }
  }

  if (values.deliveryDate) {
    assertDate(values.deliveryDate, 'Entrega');
    if (new Date(values.deliveryDate).getTime() < new Date(values.startDate).getTime()) {
      throw new WorkspaceValidationError('Data de entrega n\u00e3o pode ser anterior ao in\u00edcio.');
    }
  }

  if (values.assigneeId) {
    assertEntityExists(state.users.some((user) => user.id === values.assigneeId), 'Respons\u00e1vel');
  }
}

export function validateProjectStageInput(state: WorkspaceState, values: ProjectStageFormValues) {
  assertRequired(values.projectId, 'Projeto');
  assertRequired(values.name, 'Nome da etapa');
  assertRequired(values.stageType, 'Tipo da etapa');
  assertEntityExists(state.projects.some((project) => project.id === values.projectId), 'Projeto');

  if (values.startDate) assertDate(values.startDate, 'In\u00edcio');
  if (values.endDate) assertDate(values.endDate, 'Fim');
  if (values.startDate && values.endDate && new Date(values.endDate).getTime() < new Date(values.startDate).getTime()) {
    throw new WorkspaceValidationError('Fim da etapa n\u00e3o pode ser anterior ao in\u00edcio.');
  }

  if (values.assigneeId) {
    assertEntityExists(state.users.some((user) => user.id === values.assigneeId), 'Respons\u00e1vel');
  }
}

export function validateProjectDeliverableInput(state: WorkspaceState, values: ProjectDeliverableFormValues) {
  assertRequired(values.projectId, 'Projeto');
  assertRequired(values.name, 'Nome do entreg\u00e1vel');
  assertRequired(values.format, 'Formato');
  assertEntityExists(state.projects.some((project) => project.id === values.projectId), 'Projeto');

  if (!Number.isFinite(values.version) || values.version < 1) {
    throw new WorkspaceValidationError('Vers\u00e3o do entreg\u00e1vel precisa ser maior ou igual a 1.');
  }

  if (values.deliveryDate) assertDate(values.deliveryDate, 'Entrega');
  if (values.approvedAt) assertDate(values.approvedAt, 'Aprova\u00e7\u00e3o');
}

export function validateTaskInput(state: WorkspaceState, values: TaskFormValues) {
  assertRequired(values.title, 'T\u00edtulo');
  assertDate(values.deadline, 'Prazo');
  assertPriority(values.priority);

  let resolvedProjectId = values.projectId;

  if (values.clientId) {
    assertEntityExists(state.clients.some((client) => client.id === values.clientId), 'Cliente');
  }

  if (values.assigneeId) {
    assertEntityExists(state.users.some((user) => user.id === values.assigneeId), 'Respons\u00e1vel');
  }

  if (values.campaignId) {
    const campaign = state.campaigns.find((item) => item.id === values.campaignId);
    assertEntityExists(Boolean(campaign), 'Campanha');
    if (campaign && values.clientId && campaign.clientId !== values.clientId) {
      throw new WorkspaceValidationError('Campanha e cliente da tarefa precisam combinar.');
    }
  }

  if (values.contentId) {
    const content = state.contents.find((item) => item.id === values.contentId);
    assertEntityExists(Boolean(content), 'Conte\u00fado');
    if (content && values.clientId && content.clientId !== values.clientId) {
      throw new WorkspaceValidationError('Conte\u00fado e cliente da tarefa precisam combinar.');
    }
  }

  if (values.projectId) {
    const project = state.projects.find((item) => item.id === values.projectId);
    assertEntityExists(Boolean(project), 'Projeto');
    if (project && values.clientId && project.clientId !== values.clientId) {
      throw new WorkspaceValidationError('Projeto e cliente da tarefa precisam combinar.');
    }
  }

  if (values.projectStageId) {
    const stage = state.projectStages.find((item) => item.id === values.projectStageId);
    assertEntityExists(Boolean(stage), 'Etapa');
    if (stage && resolvedProjectId && stage.projectId !== resolvedProjectId) {
      throw new WorkspaceValidationError('Etapa e projeto da tarefa precisam combinar.');
    }
    resolvedProjectId = stage?.projectId ?? resolvedProjectId;
  }

  if (values.projectDeliverableId) {
    const deliverable = state.projectDeliverables.find((item) => item.id === values.projectDeliverableId);
    assertEntityExists(Boolean(deliverable), 'Entreg\u00e1vel');
    if (deliverable && resolvedProjectId && deliverable.projectId !== resolvedProjectId) {
      throw new WorkspaceValidationError('Entreg\u00e1vel e projeto da tarefa precisam combinar.');
    }
    resolvedProjectId = deliverable?.projectId ?? resolvedProjectId;
  }

  if (resolvedProjectId) {
    const project = state.projects.find((item) => item.id === resolvedProjectId);
    assertEntityExists(Boolean(project), 'Projeto');
    if (project && values.clientId && project.clientId !== values.clientId) {
      throw new WorkspaceValidationError('Projeto e cliente da tarefa precisam combinar.');
    }
  }
}

export function validateResourceInput(state: WorkspaceState, values: ResourceFormValues) {
  assertRequired(values.name, 'Nome do material');
  assertRequired(values.entityId, 'Item vinculado');

  if (values.kind === 'link') {
    assertUrlOrPath(values.url, 'URL ou caminho');
  } else if (!values.uploadFile && !values.url?.trim()) {
    throw new WorkspaceValidationError('Selecione um arquivo ou informe um caminho v\u00e1lido.');
  }

  if (values.entityType === 'client') {
    assertEntityExists(state.clients.some((client) => client.id === values.entityId), 'Cliente');
  }
  if (values.entityType === 'campaign') {
    assertEntityExists(state.campaigns.some((campaign) => campaign.id === values.entityId), 'Campanha');
  }
  if (values.entityType === 'content') {
    assertEntityExists(state.contents.some((content) => content.id === values.entityId), 'Conte\u00fado');
  }
  if (values.entityType === 'project') {
    assertEntityExists(state.projects.some((project) => project.id === values.entityId), 'Projeto');
  }
  if (values.entityType === 'project_stage') {
    assertEntityExists(state.projectStages.some((stage) => stage.id === values.entityId), 'Etapa');
  }
  if (values.entityType === 'project_deliverable') {
    assertEntityExists(
      state.projectDeliverables.some((deliverable) => deliverable.id === values.entityId),
      'Entreg\u00e1vel',
    );
  }
}
