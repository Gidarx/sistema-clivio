import {
  Activity,
  Campaign,
  Client,
  Content,
  EntityType,
  Project,
  ProjectDeliverable,
  ProjectStage,
  Resource,
  Task,
  User,
  WorkspaceState,
} from '../types';
import { endOfWeek, isWithinRange, normalizeText, startOfWeek } from './format';

export function buildRecord<T extends { id: string }>(items: readonly T[]): Record<string, T> {
  return items.reduce<Record<string, T>>((accumulator, item) => {
    accumulator[item.id] = item;
    return accumulator;
  }, {});
}

export function findUser(users: readonly User[], userId?: string): User | undefined {
  return users.find((user) => user.id === userId);
}

export function findClient(clients: readonly Client[], clientId?: string): Client | undefined {
  return clients.find((client) => client.id === clientId);
}

export function findCampaign(campaigns: readonly Campaign[], campaignId?: string): Campaign | undefined {
  return campaigns.find((campaign) => campaign.id === campaignId);
}

export function findProject(projects: readonly Project[], projectId?: string): Project | undefined {
  return projects.find((project) => project.id === projectId);
}

export function findProjectStage(projectStages: readonly ProjectStage[], stageId?: string): ProjectStage | undefined {
  return projectStages.find((stage) => stage.id === stageId);
}

export function findProjectDeliverable(
  projectDeliverables: readonly ProjectDeliverable[],
  deliverableId?: string,
): ProjectDeliverable | undefined {
  return projectDeliverables.find((deliverable) => deliverable.id === deliverableId);
}

export function findContent(contents: readonly Content[], contentId?: string): Content | undefined {
  return contents.find((content) => content.id === contentId);
}

export function sortByDateAsc<T>(items: readonly T[], selector: (item: T) => string | undefined): T[] {
  return [...items].sort((left, right) => {
    const leftDate = selector(left);
    const rightDate = selector(right);
    return new Date(leftDate ?? 0).getTime() - new Date(rightDate ?? 0).getTime();
  });
}

export function sortByDateDesc<T>(items: readonly T[], selector: (item: T) => string | undefined): T[] {
  return [...items].sort((left, right) => {
    const leftDate = selector(left);
    const rightDate = selector(right);
    return new Date(rightDate ?? 0).getTime() - new Date(leftDate ?? 0).getTime();
  });
}

export function matchesQuery(value: string, query: string) {
  return normalizeText(value).includes(normalizeText(query));
}

export function entityMatchesQuery(
  entity: Client | Content | Campaign | Task | Resource | Project | ProjectStage | ProjectDeliverable,
  query: string,
) {
  if (!query.trim()) return true;
  const haystack = JSON.stringify(entity);
  return matchesQuery(haystack, query);
}

export function getResourcesForEntity(
  resources: readonly Resource[],
  entityType: Resource['entityType'],
  entityId: string,
): Resource[] {
  return sortByDateDesc(
    resources.filter((resource) => resource.entityType === entityType && resource.entityId === entityId),
    (resource) => resource.createdAt,
  );
}

export function getActivitiesForEntity(activities: readonly Activity[], entityType: EntityType, entityId: string): Activity[] {
  return sortByDateDesc(
    activities.filter((activity) => activity.entityType === entityType && activity.entityId === entityId),
    (activity) => activity.createdAt,
  );
}

export function getRelatedTasks(
  tasks: readonly Task[],
  entityId: string,
  entityType: 'client' | 'content' | 'campaign' | 'project' | 'project_stage' | 'project_deliverable',
): Task[] {
  return tasks.filter((task) => {
    if (entityType === 'client') return task.clientId === entityId;
    if (entityType === 'content') return task.contentId === entityId;
    if (entityType === 'campaign') return task.campaignId === entityId;
    if (entityType === 'project') return task.projectId === entityId;
    if (entityType === 'project_stage') return task.projectStageId === entityId;
    return task.projectDeliverableId === entityId;
  });
}

export function getClientNextOperationalDate(
  clientId: string,
  contents: readonly Content[],
  tasks: readonly Task[],
  fallbackDate?: string,
) {
  const now = Date.now();
  const candidateDates = [
    ...contents
      .filter((content) => content.clientId === clientId && !['archived', 'published'].includes(content.status))
      .map((content) => content.publishDate ?? content.deadline),
    ...tasks
      .filter((task) => task.clientId === clientId && !['completed', 'canceled'].includes(task.status))
      .map((task) => task.deadline),
    fallbackDate,
  ].filter((value): value is string => Boolean(value));

  const sortedDates = candidateDates
    .map((value) => ({ value, timestamp: new Date(value).getTime() }))
    .filter((item) => !Number.isNaN(item.timestamp))
    .sort((left, right) => left.timestamp - right.timestamp);

  return sortedDates.find((item) => item.timestamp >= now)?.value ?? sortedDates[0]?.value;
}

export function getDashboardSummary(state: WorkspaceState): {
  activeClients: number;
  contentsInProgress: number;
  lateContents: number;
  readyContents: number;
  publishedContents: number;
  weeklyContents: Content[];
  activeCampaigns: Campaign[];
} {
  const activeClients = state.clients.filter((client) => client.status === 'active').length;
  const contentsInProgress = state.contents.filter((content) => content.status === 'production').length;
  const lateContents = state.contents.filter((content) => content.status === 'late').length;
  const readyContents = state.contents.filter((content) => content.status === 'ready').length;
  const publishedContents = state.contents.filter((content) => content.status === 'published').length;
  const weekStart = startOfWeek(new Date(), state.settings.weekStartsOn);
  const weekEnd = endOfWeek(new Date(), state.settings.weekStartsOn);
  const weeklyContents = state.contents.filter((content) => {
    const date = content.publishDate ?? content.deadline;
    return isWithinRange(date, weekStart, weekEnd);
  });

  return {
    activeClients,
    contentsInProgress,
    lateContents,
    readyContents,
    publishedContents,
    weeklyContents,
    activeCampaigns: state.campaigns.filter((campaign) => campaign.status === 'active'),
  };
}

export function getEntityLabel(state: WorkspaceState, entityType: EntityType, entityId: string) {
  switch (entityType) {
    case 'client':
      return findClient(state.clients, entityId)?.name ?? 'Cliente';
    case 'content':
      return findContent(state.contents, entityId)?.title ?? 'Conte\u00fado';
    case 'campaign':
      return findCampaign(state.campaigns, entityId)?.name ?? 'Campanha';
    case 'project':
      return findProject(state.projects, entityId)?.name ?? 'Projeto';
    case 'project_stage':
      return findProjectStage(state.projectStages, entityId)?.name ?? 'Etapa';
    case 'project_deliverable':
      return findProjectDeliverable(state.projectDeliverables, entityId)?.name ?? 'Entreg\u00e1vel';
    case 'task':
      return state.tasks.find((task) => task.id === entityId)?.title ?? 'Tarefa';
    case 'resource':
      return state.resources.find((resource) => resource.id === entityId)?.name ?? 'Arquivo';
    default:
      return 'Item';
  }
}
