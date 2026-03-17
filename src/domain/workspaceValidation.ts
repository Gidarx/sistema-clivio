import {
  CampaignFormValues,
  ClientFormValues,
  ContentFormValues,
  PriorityLevel,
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
    throw new WorkspaceValidationError(`${label} é obrigatório.`);
  }
}

function assertDate(value: string | undefined, label: string) {
  if (!value || Number.isNaN(new Date(value).getTime())) {
    throw new WorkspaceValidationError(`${label} precisa ser uma data válida.`);
  }
}

function assertEmail(value: string | undefined, label: string) {
  assertRequired(value, label);
  if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new WorkspaceValidationError(`${label} precisa ser um email válido.`);
  }
}

function assertUrlOrPath(value: string | undefined, label: string) {
  assertRequired(value, label);
  if (!value) return;
  const looksLikeUrl = /^(https?:\/\/|mailto:|tel:)/i.test(value);
  const looksLikePath = /^(\/|[a-zA-Z]:\\|\.\/|\.\.\/)/.test(value);
  if (!looksLikeUrl && !looksLikePath) {
    throw new WorkspaceValidationError(`${label} precisa ser uma URL ou caminho válido.`);
  }
}

function assertPriority(priority: PriorityLevel) {
  if (!['low', 'medium', 'high', 'urgent'].includes(priority)) {
    throw new WorkspaceValidationError('Prioridade inválida.');
  }
}

function assertEntityExists(exists: boolean, label: string) {
  if (!exists) {
    throw new WorkspaceValidationError(`${label} vinculado não existe.`);
  }
}

export function validateClientInput(values: ClientFormValues) {
  assertRequired(values.name, 'Nome da marca');
  assertRequired(values.niche, 'Nicho');
  assertRequired(values.plan, 'Plano contratado');
  assertRequired(values.primaryContact, 'Contato principal');
  assertEmail(values.email, 'Email');
  assertDate(values.startDate, 'Data de entrada');
  if (values.nextDelivery) assertDate(values.nextDelivery, 'Próxima entrega');
  if (values.monthlyContentQuota < 0) {
    throw new WorkspaceValidationError('Quota mensal não pode ser negativa.');
  }
}

export function validateCampaignInput(state: WorkspaceState, values: CampaignFormValues) {
  assertRequired(values.name, 'Nome da campanha');
  assertRequired(values.clientId, 'Cliente');
  assertEntityExists(state.clients.some((client) => client.id === values.clientId), 'Cliente');
  assertDate(values.startDate, 'Início');
  assertDate(values.endDate, 'Fim');
  if (new Date(values.endDate).getTime() < new Date(values.startDate).getTime()) {
    throw new WorkspaceValidationError('Fim da campanha não pode ser anterior ao início.');
  }
  if (values.assigneeId) {
    assertEntityExists(state.users.some((user) => user.id === values.assigneeId), 'Responsável');
  }
}

export function validateContentInput(state: WorkspaceState, values: ContentFormValues) {
  assertRequired(values.title, 'Título');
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
      throw new WorkspaceValidationError('Campanha e cliente do conteúdo precisam combinar.');
    }
  }
  if (values.assigneeId) {
    assertEntityExists(state.users.some((user) => user.id === values.assigneeId), 'Responsável');
  }
}

export function validateTaskInput(state: WorkspaceState, values: TaskFormValues) {
  assertRequired(values.title, 'Título');
  assertDate(values.deadline, 'Prazo');
  assertPriority(values.priority);
  if (values.clientId) {
    assertEntityExists(state.clients.some((client) => client.id === values.clientId), 'Cliente');
  }
  if (values.assigneeId) {
    assertEntityExists(state.users.some((user) => user.id === values.assigneeId), 'Responsável');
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
    assertEntityExists(Boolean(content), 'Conteúdo');
    if (content && values.clientId && content.clientId !== values.clientId) {
      throw new WorkspaceValidationError('Conteúdo e cliente da tarefa precisam combinar.');
    }
  }
}

export function validateResourceInput(state: WorkspaceState, values: ResourceFormValues) {
  assertRequired(values.name, 'Nome do material');
  assertRequired(values.entityId, 'Item vinculado');

  if (values.kind === 'link') {
    assertUrlOrPath(values.url, 'URL ou caminho');
  } else if (!values.uploadFile && !values.url?.trim()) {
    throw new WorkspaceValidationError('Selecione um arquivo ou informe um caminho válido.');
  }

  if (values.entityType === 'client') {
    assertEntityExists(state.clients.some((client) => client.id === values.entityId), 'Cliente');
  }
  if (values.entityType === 'campaign') {
    assertEntityExists(state.campaigns.some((campaign) => campaign.id === values.entityId), 'Campanha');
  }
  if (values.entityType === 'content') {
    assertEntityExists(state.contents.some((content) => content.id === values.entityId), 'Conteúdo');
  }
}
