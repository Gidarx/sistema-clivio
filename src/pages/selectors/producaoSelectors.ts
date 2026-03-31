import { Project, ProjectDeliverable, ProjectStage, User, Client } from '../../types';
import { buildRecord, sortByDateAsc, sortByDateDesc } from '../../utils/workspace';

export const STAGE_COLUMNS: Array<ProjectStage['status']> = ['pending', 'in_progress', 'late', 'completed', 'paused'];

export type ProductionFilters = {
  query: string;
  projectFilter: 'all' | string;
  stageStatusFilter: 'all' | ProjectStage['status'];
  deliverableStatusFilter: 'all' | ProjectDeliverable['status'];
};

export function isLateStage(stage: ProjectStage) {
  if (stage.status === 'late') return true;
  if (!stage.endDate || ['completed', 'paused'].includes(stage.status)) return false;
  return new Date(stage.endDate).getTime() < Date.now();
}

export function isUpcomingDeliverable(deliverable: ProjectDeliverable) {
  if (!deliverable.deliveryDate || ['approved', 'delivered'].includes(deliverable.status)) return false;
  const diff = new Date(deliverable.deliveryDate).getTime() - Date.now();
  return diff >= 0 && diff <= 604_800_000;
}

type ProductionSelectorInput = {
  projects: Project[];
  projectStages: ProjectStage[];
  projectDeliverables: ProjectDeliverable[];
  clients: Client[];
  users: User[];
  filters: ProductionFilters;
};

export function selectProductionViewModel({
  projects,
  projectStages,
  projectDeliverables,
  clients,
  users,
  filters,
}: ProductionSelectorInput) {
  const normalizedQuery = filters.query.trim().toLowerCase();
  const activeProjects = sortByDateAsc<Project>(
    projects.filter((project) => project.status !== 'archived' && !project.archivedAt),
    (project) => project.deliveryDate ?? project.endDate ?? project.startDate,
  );

  const projectRecord = buildRecord(activeProjects);
  const clientRecord = buildRecord(clients);
  const userRecord = buildRecord(users);

  const filteredStages = sortByDateAsc<ProjectStage>(
    projectStages.filter((stage) => {
      if (stage.archivedAt) return false;
      const project = projectRecord[stage.projectId];
      if (!project) return false;

      const client = clientRecord[project.clientId];
      const assignee = userRecord[stage.assigneeId ?? ''];
      const matchesProject = filters.projectFilter === 'all' || stage.projectId === filters.projectFilter;
      const matchesStatus = filters.stageStatusFilter === 'all' || stage.status === filters.stageStatusFilter;
      const haystack = [stage.name, stage.stageType, stage.notes ?? '', project.name, client?.name ?? '', assignee?.name ?? '']
        .join(' ')
        .toLowerCase();
      const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);
      return matchesProject && matchesStatus && matchesQuery;
    }),
    (stage) => stage.endDate ?? stage.startDate,
  );

  const filteredDeliverables = sortByDateAsc<ProjectDeliverable>(
    projectDeliverables.filter((deliverable) => {
      if (deliverable.archivedAt) return false;
      const project = projectRecord[deliverable.projectId];
      if (!project) return false;

      const client = clientRecord[project.clientId];
      const matchesProject = filters.projectFilter === 'all' || deliverable.projectId === filters.projectFilter;
      const matchesStatus =
        filters.deliverableStatusFilter === 'all' || deliverable.status === filters.deliverableStatusFilter;
      const haystack = [deliverable.name, deliverable.format, `v${deliverable.version}`, project.name, client?.name ?? '']
        .join(' ')
        .toLowerCase();
      const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);
      return matchesProject && matchesStatus && matchesQuery;
    }),
    (deliverable) => deliverable.deliveryDate ?? deliverable.updatedAt ?? deliverable.createdAt,
  );

  const groupedStages = STAGE_COLUMNS.reduce<Record<ProjectStage['status'], ProjectStage[]>>(
    (accumulator, status) => ({
      ...accumulator,
      [status]: filteredStages.filter((stage) => stage.status === status),
    }),
    {
      pending: [],
      in_progress: [],
      late: [],
      completed: [],
      paused: [],
    },
  );

  const visibleStageCount = filteredStages.filter((stage) => !['completed', 'paused'].includes(stage.status)).length;
  const lateStageCount = filteredStages.filter(isLateStage).length;
  const upcomingDeliveriesCount = filteredDeliverables.filter(isUpcomingDeliverable).length;
  const approvedDeliverablesCount = filteredDeliverables.filter((deliverable) => deliverable.status === 'approved').length;

  const deliverablesByProject = sortByDateDesc<Project>(
    activeProjects.filter((project) => filteredDeliverables.some((deliverable) => deliverable.projectId === project.id)),
    (project) => project.deliveryDate ?? project.endDate ?? project.startDate,
  );

  const openProjects = activeProjects.filter((project) => project.status !== 'delivered');

  const projectStageCountRecord = projectStages.reduce<Record<string, number>>((accumulator, stage) => {
    if (stage.archivedAt) return accumulator;
    accumulator[stage.projectId] = (accumulator[stage.projectId] ?? 0) + 1;
    return accumulator;
  }, {});

  const projectDeliverableCountRecord = projectDeliverables.reduce<Record<string, number>>((accumulator, deliverable) => {
    if (deliverable.archivedAt) return accumulator;
    accumulator[deliverable.projectId] = (accumulator[deliverable.projectId] ?? 0) + 1;
    return accumulator;
  }, {});

  return {
    activeProjects,
    projectRecord,
    clientRecord,
    userRecord,
    filteredStages,
    filteredDeliverables,
    groupedStages,
    visibleStageCount,
    lateStageCount,
    upcomingDeliveriesCount,
    approvedDeliverablesCount,
    deliverablesByProject,
    openProjects,
    projectStageCountRecord,
    projectDeliverableCountRecord,
  };
}
