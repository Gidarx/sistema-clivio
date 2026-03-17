import {
  Activity,
  Content,
  NotificationItem,
  NotificationPreferences,
  NotificationRead,
  Task,
  WorkspaceInvitation,
  WorkspaceRole,
  WorkspaceState,
} from '../types';

const RECENT_ACTIVITY_WINDOW_MS = 1000 * 60 * 60 * 72;
const DUE_SOON_WINDOW_MS = 1000 * 60 * 60 * 30;

const notificationPriorityRank: Record<NotificationItem['priority'], number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function createDefaultNotificationPreferences(): NotificationPreferences {
  return {
    digestEnabled: true,
    deadlineAlertsEnabled: true,
    activityAlertsEnabled: true,
    invitationAlertsEnabled: true,
  };
}

export function normalizeNotificationPreferences(
  value?: Partial<NotificationPreferences> | null,
): NotificationPreferences {
  const defaults = createDefaultNotificationPreferences();
  return {
    digestEnabled: value?.digestEnabled ?? defaults.digestEnabled,
    deadlineAlertsEnabled: value?.deadlineAlertsEnabled ?? defaults.deadlineAlertsEnabled,
    activityAlertsEnabled: value?.activityAlertsEnabled ?? defaults.activityAlertsEnabled,
    invitationAlertsEnabled: value?.invitationAlertsEnabled ?? defaults.invitationAlertsEnabled,
  };
}

type BuildWorkspaceNotificationsInput = {
  state: WorkspaceState;
  currentUserId: string;
  currentWorkspaceRole: WorkspaceRole | null;
  incomingInvitations: WorkspaceInvitation[];
  now?: Date;
};

function compareByUnreadAndDate(left: NotificationItem, right: NotificationItem) {
  const readScore = Number(Boolean(left.readAt)) - Number(Boolean(right.readAt));
  if (readScore !== 0) return readScore;

  const priorityScore = notificationPriorityRank[right.priority] - notificationPriorityRank[left.priority];
  if (priorityScore !== 0) return priorityScore;

  return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
}

function buildTimezoneNow(now: Date, timeZone: string) {
  try {
    return new Date(now.toLocaleString('en-US', { timeZone }));
  } catch {
    return new Date(now);
  }
}

function formatDateKey(value: Date) {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildDigestTimestamp(now: Date, timeZone: string, digest: string) {
  const timezoneNow = buildTimezoneNow(now, timeZone);
  const [hours, minutes] = digest.split(':').map((chunk) => Number.parseInt(chunk, 10));
  const digestAt = new Date(timezoneNow);
  digestAt.setHours(Number.isFinite(hours) ? hours : 9, Number.isFinite(minutes) ? minutes : 0, 0, 0);

  if (timezoneNow.getTime() < digestAt.getTime()) {
    return undefined;
  }

  return {
    keyDate: formatDateKey(timezoneNow),
    createdAt: digestAt.toISOString(),
  };
}

function isManagerScope(role: WorkspaceRole | null) {
  return role === 'admin' || role === 'manager';
}

function getEntityHref(entityType: NotificationItem['entityType'], entityId?: string) {
  if (!entityId && entityType !== 'workspace') return undefined;
  if (entityType === 'client') return '/clientes';
  if (entityType === 'content') return entityId ? `/conteudos/${entityId}` : '/conteudos';
  if (entityType === 'campaign') return entityId ? `/campanhas/${entityId}` : '/campanhas';
  if (entityType === 'task') return '/tarefas';
  if (entityType === 'resource') return '/arquivos';
  if (entityType === 'workspace') return '/configuracoes';
  return undefined;
}

function applyReadState(items: NotificationItem[], reads: NotificationRead[]) {
  const readsByKey = new Map(reads.map((item) => [item.notificationKey, item.readAt]));
  return items
    .map((item) => ({
      ...item,
      readAt: readsByKey.get(item.key),
    }))
    .sort(compareByUnreadAndDate);
}

function buildIncomingInvitationNotifications(incomingInvitations: WorkspaceInvitation[]): NotificationItem[] {
  return incomingInvitations
    .filter((invitation) => invitation.status === 'pending')
    .map((invitation) => ({
      key: `incoming-invitation:${invitation.id}`,
      source: 'invitation' as const,
      priority: 'high' as const,
      title: `Convite para ${invitation.workspaceName ?? 'workspace'}`,
      description: `${invitation.invitedByName ?? 'Alguém do time'} convidou você como ${invitation.role}.`,
      createdAt: invitation.invitedAt,
      href: '/configuracoes',
      entityType: 'workspace' as const,
      entityId: invitation.workspaceId,
    }));
}

function shouldIncludeTask(task: Task, currentUserId: string, currentWorkspaceRole: WorkspaceRole | null) {
  if (task.archivedAt) return false;
  if (task.status === 'completed' || task.status === 'canceled') return false;
  if (isManagerScope(currentWorkspaceRole)) return true;
  return task.assigneeId === currentUserId;
}

function shouldIncludeContent(content: Content, currentUserId: string, currentWorkspaceRole: WorkspaceRole | null) {
  if (content.archivedAt) return false;
  if (content.status === 'published') return false;
  if (isManagerScope(currentWorkspaceRole)) return true;
  return content.assigneeId === currentUserId;
}

function buildTaskDeadlineNotifications(
  tasks: Task[],
  now: Date,
  currentUserId: string,
  currentWorkspaceRole: WorkspaceRole | null,
): NotificationItem[] {
  return tasks.flatMap((task) => {
    if (!shouldIncludeTask(task, currentUserId, currentWorkspaceRole)) return [];

    const deadlineAt = new Date(task.deadline);
    const delta = deadlineAt.getTime() - now.getTime();

    if (delta < 0) {
      return [
        {
          key: `task-overdue:${task.id}`,
          source: 'deadline' as const,
          priority: 'high' as const,
          title: 'Tarefa atrasada',
          description: `${task.title} passou do prazo e precisa de atenção.`,
          createdAt: task.deadline,
          href: '/tarefas',
          entityType: 'task' as const,
          entityId: task.id,
        },
      ];
    }

    if (delta <= DUE_SOON_WINDOW_MS) {
      return [
        {
          key: `task-due-soon:${task.id}:${task.deadline}`,
          source: 'deadline' as const,
          priority: task.priority === 'urgent' || task.priority === 'high' ? 'high' : 'medium',
          title: 'Tarefa perto do prazo',
          description: `${task.title} vence em breve.`,
          createdAt: task.deadline,
          href: '/tarefas',
          entityType: 'task' as const,
          entityId: task.id,
        },
      ];
    }

    return [];
  });
}

function buildContentDeadlineNotifications(
  contents: Content[],
  now: Date,
  currentUserId: string,
  currentWorkspaceRole: WorkspaceRole | null,
): NotificationItem[] {
  return contents.flatMap((content) => {
    if (!shouldIncludeContent(content, currentUserId, currentWorkspaceRole)) return [];

    const referenceDate = content.publishDate ?? content.deadline;
    const referenceAt = new Date(referenceDate);
    const delta = referenceAt.getTime() - now.getTime();

    if (delta < 0 && content.status !== 'ready') {
      return [
        {
          key: `content-overdue:${content.id}`,
          source: 'deadline' as const,
          priority: 'high' as const,
          title: 'Conteúdo fora do prazo',
          description: `${content.title} precisa ser revisado para não travar a publicação.`,
          createdAt: referenceDate,
          href: `/conteudos/${content.id}`,
          entityType: 'content' as const,
          entityId: content.id,
        },
      ];
    }

    if (delta <= DUE_SOON_WINDOW_MS) {
      return [
        {
          key: `content-due-soon:${content.id}:${referenceDate}`,
          source: 'deadline' as const,
          priority: content.priority === 'urgent' || content.priority === 'high' ? 'high' : 'medium',
          title: content.publishDate ? 'Publicação chegando' : 'Entrega perto do prazo',
          description: `${content.title} entra na janela crítica nas próximas horas.`,
          createdAt: referenceDate,
          href: `/conteudos/${content.id}`,
          entityType: 'content' as const,
          entityId: content.id,
        },
      ];
    }

    return [];
  });
}

function buildActivityNotifications(activities: Activity[], now: Date, currentUserId: string): NotificationItem[] {
  return activities
    .filter((activity) => activity.userId !== currentUserId)
    .filter((activity) => now.getTime() - new Date(activity.createdAt).getTime() <= RECENT_ACTIVITY_WINDOW_MS)
    .slice(0, 10)
    .map((activity) => ({
      key: `activity:${activity.id}`,
      source: 'activity' as const,
      priority: 'low' as const,
      title: activity.title,
      description: activity.description,
      createdAt: activity.createdAt,
      href: getEntityHref(activity.entityType, activity.entityId),
      entityType: activity.entityType,
      entityId: activity.entityId,
    }));
}

function buildDigestNotification(
  state: WorkspaceState,
  now: Date,
  currentUserId: string,
  currentWorkspaceRole: WorkspaceRole | null,
  incomingInvitations: WorkspaceInvitation[],
): NotificationItem | undefined {
  const digestTimestamp = buildDigestTimestamp(now, state.settings.timezone, state.settings.notificationDigest);
  if (!digestTimestamp) return undefined;

  const overdueTasks = buildTaskDeadlineNotifications(state.tasks, now, currentUserId, currentWorkspaceRole).filter(
    (item) => item.key.startsWith('task-overdue:'),
  ).length;
  const overdueContents = buildContentDeadlineNotifications(state.contents, now, currentUserId, currentWorkspaceRole).filter(
    (item) => item.key.startsWith('content-overdue:'),
  ).length;
  const incomingInvitesCount = incomingInvitations.filter((item) => item.status === 'pending').length;

  const summaryParts = [
    overdueTasks ? `${overdueTasks} tarefa${overdueTasks > 1 ? 's' : ''} atrasada${overdueTasks > 1 ? 's' : ''}` : null,
    overdueContents ? `${overdueContents} conteúdo${overdueContents > 1 ? 's' : ''} fora do prazo` : null,
    incomingInvitesCount ? `${incomingInvitesCount} convite${incomingInvitesCount > 1 ? 's' : ''} pendente${incomingInvitesCount > 1 ? 's' : ''}` : null,
  ].filter(Boolean);

  if (!summaryParts.length) {
    return undefined;
  }

  return {
    key: `digest:${state.workspace?.id ?? 'workspace'}:${digestTimestamp.keyDate}`,
    source: 'digest' as const,
    priority: 'medium' as const,
    title: 'Resumo diário do workspace',
    description: summaryParts.join(' | '),
    createdAt: digestTimestamp.createdAt,
    href: '/',
    entityType: 'workspace' as const,
    entityId: state.workspace?.id,
  };
}

export function buildWorkspaceNotifications({
  state,
  currentUserId,
  currentWorkspaceRole,
  incomingInvitations,
  now = new Date(),
}: BuildWorkspaceNotificationsInput): NotificationItem[] {
  const preferences = normalizeNotificationPreferences(state.settings.notificationPreferences);
  const items: NotificationItem[] = [];

  if (preferences.invitationAlertsEnabled) {
    items.push(...buildIncomingInvitationNotifications(incomingInvitations));
  }

  if (preferences.deadlineAlertsEnabled) {
    items.push(...buildTaskDeadlineNotifications(state.tasks, now, currentUserId, currentWorkspaceRole));
    items.push(...buildContentDeadlineNotifications(state.contents, now, currentUserId, currentWorkspaceRole));
  }

  if (preferences.activityAlertsEnabled) {
    items.push(...buildActivityNotifications(state.activities, now, currentUserId));
  }

  if (preferences.digestEnabled) {
    const digest = buildDigestNotification(state, now, currentUserId, currentWorkspaceRole, incomingInvitations);
    if (digest) {
      items.push(digest);
    }
  }

  return applyReadState(items, state.notificationReads);
}
