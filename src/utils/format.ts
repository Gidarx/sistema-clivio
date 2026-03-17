import {
  CampaignStatus,
  ClientStatus,
  ContentStatus,
  ContentType,
  EntityType,
  PriorityLevel,
  ResourceCategory,
  ResourceKind,
  SocialChannel,
  TaskStatus,
  WorkspaceInvitationStatus,
  WorkspaceRole,
} from '../types';

const locale = 'pt-BR';

export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
  active: 'Ativo',
  onboarding: 'Onboarding',
  paused: 'Pausado',
  archived: 'Arquivado',
};

export const CONTENT_STATUS_LABELS: Record<ContentStatus, string> = {
  idea: 'Ideia',
  planned: 'Planejado',
  production: 'Produção',
  ready: 'Pronto',
  published: 'Publicado',
  late: 'Atrasado',
  archived: 'Arquivado',
};

export const CAMPAIGN_STATUS_LABELS: Record<CampaignStatus, string> = {
  planning: 'Planejamento',
  active: 'Ativa',
  paused: 'Pausada',
  completed: 'Concluída',
  archived: 'Arquivada',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pendente',
  in_progress: 'Em andamento',
  completed: 'Concluída',
  late: 'Atrasada',
  canceled: 'Cancelada',
};

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  low: 'Baixa',
  medium: 'Média',
  high: 'Alta',
  urgent: 'Urgente',
};

export const CHANNEL_LABELS: Record<SocialChannel, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  youtube: 'YouTube',
  x: 'X / Twitter',
  other: 'Outro',
};

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  post: 'Post',
  carousel: 'Carrossel',
  reels: 'Reels',
  story: 'Story',
  video: 'Vídeo',
  campaign: 'Campanha',
  single: 'Peça avulsa',
};

export const RESOURCE_CATEGORY_LABELS: Record<ResourceCategory, string> = {
  briefing: 'Briefing',
  asset: 'Asset',
  document: 'Documento',
  reference: 'Referência',
};

export const RESOURCE_KIND_LABELS: Record<ResourceKind, string> = {
  file: 'Arquivo',
  link: 'Link',
};

export const ENTITY_TYPE_LABELS: Record<EntityType, string> = {
  client: 'Cliente',
  content: 'Conteúdo',
  campaign: 'Campanha',
  task: 'Tarefa',
  resource: 'Arquivo',
};

export const WORKSPACE_ROLE_LABELS: Record<WorkspaceRole, string> = {
  admin: 'Admin',
  manager: 'Gestor',
  editor: 'Editor',
  contributor: 'Colaborador',
  viewer: 'Leitor',
};

export const WORKSPACE_INVITATION_STATUS_LABELS: Record<WorkspaceInvitationStatus, string> = {
  pending: 'Pendente',
  accepted: 'Aceito',
  revoked: 'Revogado',
  expired: 'Expirado',
};

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(' ');
}

export function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function formatDate(value?: string, options?: Intl.DateTimeFormatOptions) {
  if (!value) return '--';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...options,
  }).format(new Date(value));
}

export function formatDateTime(value?: string) {
  if (!value) return '--';
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export function formatMonthLabel(value: Date) {
  return new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(value);
}

export function formatWeekdayLabel(value: Date, format: 'short' | 'long' = 'short') {
  return new Intl.DateTimeFormat(locale, {
    weekday: format,
  }).format(value);
}

export function formatDayNumber(value: Date) {
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
  }).format(value);
}

export const getDayNumber = formatDayNumber;

export function toInputDateTimeValue(value?: string) {
  if (!value) return '';
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

export function fromInputDateTimeValue(value: string) {
  return new Date(value).toISOString();
}

export function normalizeText(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function getInitials(value: string) {
  return value
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function startOfDay(value: Date) {
  const next = new Date(value);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function endOfDay(value: Date) {
  const next = new Date(value);
  next.setHours(23, 59, 59, 999);
  return next;
}

export function addDays(value: Date, amount: number) {
  const next = new Date(value);
  next.setDate(next.getDate() + amount);
  return next;
}

export function startOfWeek(value: Date, weekStartsOn: 'monday' | 'sunday' = 'monday') {
  const day = value.getDay();
  const diff = weekStartsOn === 'monday' ? (day === 0 ? -6 : 1 - day) : -day;
  return startOfDay(addDays(value, diff));
}

export function endOfWeek(value: Date, weekStartsOn: 'monday' | 'sunday' = 'monday') {
  return endOfDay(addDays(startOfWeek(value, weekStartsOn), 6));
}

export function startOfMonth(value: Date) {
  return new Date(value.getFullYear(), value.getMonth(), 1);
}

export function endOfMonth(value: Date) {
  return endOfDay(new Date(value.getFullYear(), value.getMonth() + 1, 0));
}

export function isSameDay(left: Date | string, right: Date | string) {
  const a = startOfDay(new Date(left));
  const b = startOfDay(new Date(right));
  return a.getTime() === b.getTime();
}

export function isWithinRange(value: Date | string, start: Date, end: Date) {
  const target = new Date(value).getTime();
  return target >= start.getTime() && target <= end.getTime();
}

export function getMonthGrid(anchor: Date, weekStartsOn: 'monday' | 'sunday' = 'monday') {
  const monthStart = startOfMonth(anchor);
  const monthEnd = endOfMonth(anchor);
  const gridStart = startOfWeek(monthStart, weekStartsOn);
  const gridEnd = endOfWeek(monthEnd, weekStartsOn);
  const days: Date[] = [];
  let cursor = new Date(gridStart);
  while (cursor <= gridEnd) {
    days.push(new Date(cursor));
    cursor = addDays(cursor, 1);
  }
  return days;
}

export function formatRelativeDeadline(value?: string) {
  if (!value) return '--';
  const now = startOfDay(new Date());
  const target = startOfDay(new Date(value));
  const diff = Math.round((target.getTime() - now.getTime()) / 86_400_000);
  if (diff === 0) return 'Hoje';
  if (diff === 1) return 'Amanhã';
  if (diff > 1) return `Em ${diff} dias`;
  if (diff === -1) return 'Ontem';
  return `${Math.abs(diff)} dias atrás`;
}

export function getEntityRoute(entityType: EntityType, entityId: string) {
  switch (entityType) {
    case 'client':
      return `/clientes/${entityId}`;
    case 'content':
      return `/conteudos/${entityId}`;
    case 'campaign':
      return `/campanhas/${entityId}`;
    case 'task':
      return `/tarefas?taskId=${entityId}`;
    case 'resource':
      return `/arquivos?resourceId=${entityId}`;
    default:
      return '/';
  }
}
