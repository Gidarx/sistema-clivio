import { startOfWeek, addDays, TASK_STATUS_LABELS, PROJECT_STAGE_STATUS_LABELS, DELIVERABLE_STATUS_LABELS } from '../../utils/format';
import { buildRecord, getDashboardSummary, sortByDateAsc, sortByDateDesc } from '../../utils/workspace';
import { Activity, Content, Project, WorkspaceState } from '../../types';

const filmmakerProjectStatusOrder: Project['status'][] = [
  'planning',
  'pre_production',
  'production',
  'post_production',
  'delivered',
];

function getProjectReferenceDate(project: Project) {
  return project.deliveryDate ?? project.endDate ?? project.startDate;
}

export function selectFilmmakerDashboardViewModel(state: WorkspaceState) {
  const userRecord = buildRecord(state.users);
  const clientRecord = buildRecord(state.clients);
  const projectRecord = buildRecord(state.projects);
  const projectStageRecord = buildRecord(state.projectStages);
  const projectDeliverableRecord = buildRecord(state.projectDeliverables);

  const now = Date.now();
  const deliveryWindowEnd = now + 1_209_600_000;
  const activeClients = state.clients.filter((client) => client.status === 'active').length;
  const visibleProjects = state.projects.filter((project) => project.status !== 'archived');
  const activeProjects = visibleProjects.filter((project) => project.status !== 'delivered');
  const activeProjectIds = new Set(activeProjects.map((project) => project.id));
  const totalForBar = Math.max(activeProjects.length, 1);
  const productionProjects = activeProjects.filter((project) => ['production', 'post_production'].includes(project.status));
  const activeDeliverables = state.projectDeliverables.filter((deliverable) => !deliverable.archivedAt);
  const deliveredDeliverables = activeDeliverables.filter((deliverable) => deliverable.status === 'delivered').length;
  const deliverablesCompletionRatio = activeDeliverables.length ? deliveredDeliverables / activeDeliverables.length : 0;
  const reviewProjectIds = new Set(
    activeDeliverables
      .filter((deliverable) => ['in_review', 'approved'].includes(deliverable.status) && activeProjectIds.has(deliverable.projectId))
      .map((deliverable) => deliverable.projectId),
  );

  const lateTaskProjectIds = new Set(
    state.tasks
      .map((task) => {
        if (task.status !== 'late') return undefined;
        return (
          task.projectId ??
          (task.projectStageId ? projectStageRecord[task.projectStageId]?.projectId : undefined) ??
          (task.projectDeliverableId ? projectDeliverableRecord[task.projectDeliverableId]?.projectId : undefined)
        );
      })
      .filter((projectId): projectId is string => Boolean(projectId) && activeProjectIds.has(projectId)),
  );

  const lateStageProjectIds = new Set(
    state.projectStages
      .filter((stage) => stage.status === 'late' && !stage.archivedAt && activeProjectIds.has(stage.projectId))
      .map((stage) => stage.projectId),
  );

  const overdueDeliverableProjectIds = new Set(
    activeDeliverables
      .filter(
        (deliverable) =>
          deliverable.status !== 'delivered' &&
          deliverable.deliveryDate &&
          new Date(deliverable.deliveryDate).getTime() < now &&
          activeProjectIds.has(deliverable.projectId),
      )
      .map((deliverable) => deliverable.projectId),
  );

  const overdueProjectIds = new Set(
    activeProjects
      .filter((project) => {
        const referenceDate = project.deliveryDate ?? project.endDate;
        return Boolean(referenceDate) && new Date(referenceDate ?? '').getTime() < now;
      })
      .map((project) => project.id),
  );

  const criticalProjectIds = new Set([
    ...lateTaskProjectIds,
    ...lateStageProjectIds,
    ...overdueDeliverableProjectIds,
    ...overdueProjectIds,
  ]);

  const onTrackProjects = activeProjects.filter((project) => !criticalProjectIds.has(project.id));
  const onTrackPercent = Math.round((onTrackProjects.length / totalForBar) * 100);
  const productionPercent = Math.round((productionProjects.length / totalForBar) * 100);
  const reviewPercent = Math.round((reviewProjectIds.size / totalForBar) * 100);
  const criticalPercent = Math.round((criticalProjectIds.size / totalForBar) * 100);

  const upcomingProjects = sortByDateAsc<Project>(
    activeProjects.filter((project) => {
      const referenceTime = new Date(getProjectReferenceDate(project)).getTime();
      return referenceTime >= now && referenceTime <= deliveryWindowEnd;
    }),
    (project) => getProjectReferenceDate(project),
  ).slice(0, 4);

  const projectStatusMetrics = filmmakerProjectStatusOrder.map((status) => ({
    status,
    value: visibleProjects.filter((project) => project.status === status).length,
  }));

  const projectStageCountRecord = state.projectStages.reduce<Record<string, number>>((accumulator, stage) => {
    if (stage.archivedAt) return accumulator;
    accumulator[stage.projectId] = (accumulator[stage.projectId] ?? 0) + 1;
    return accumulator;
  }, {});

  const projectDeliverableCountRecord = state.projectDeliverables.reduce<Record<string, number>>((accumulator, deliverable) => {
    if (deliverable.archivedAt) return accumulator;
    accumulator[deliverable.projectId] = (accumulator[deliverable.projectId] ?? 0) + 1;
    return accumulator;
  }, {});

  const weekItems = sortByDateAsc(
    [
      ...state.projectStages.flatMap((stage) => {
        const referenceDate = stage.endDate ?? stage.startDate;
        if (!referenceDate || stage.archivedAt) return [];
        return [{
          id: `stage-${stage.id}`,
          date: referenceDate,
          href: `/app/projetos/${stage.projectId}`,
          title: stage.name,
          subtitle: `Etapa - ${projectRecord[stage.projectId]?.name ?? 'Projeto'} - ${PROJECT_STAGE_STATUS_LABELS[stage.status]}`,
        }];
      }),
      ...state.projectDeliverables.flatMap((deliverable) => {
        if (!deliverable.deliveryDate || deliverable.archivedAt) return [];
        return [{
          id: `deliverable-${deliverable.id}`,
          date: deliverable.deliveryDate,
          href: `/app/projetos/${deliverable.projectId}`,
          title: deliverable.name,
          subtitle: `Entrega - ${projectRecord[deliverable.projectId]?.name ?? 'Projeto'} - ${DELIVERABLE_STATUS_LABELS[deliverable.status]}`,
        }];
      }),
      ...state.tasks.flatMap((task) => {
        if (['completed', 'canceled'].includes(task.status)) return [];
        const relatedProjectId =
          task.projectId ??
          (task.projectStageId ? projectStageRecord[task.projectStageId]?.projectId : undefined) ??
          (task.projectDeliverableId ? projectDeliverableRecord[task.projectDeliverableId]?.projectId : undefined);
        if (!task.deadline || !relatedProjectId) return [];
        return [{
          id: `task-${task.id}`,
          date: task.deadline,
          href: `/app/projetos/${relatedProjectId}`,
          title: task.title,
          subtitle: `Tarefa - ${projectRecord[relatedProjectId]?.name ?? 'Projeto'} - ${TASK_STATUS_LABELS[task.status]}`,
        }];
      }),
    ],
    (item) => item.date,
  );

  const weekDays = Array.from({ length: 5 }, (_, index) => {
    const day = addDays(startOfWeek(new Date(), state.settings.weekStartsOn), index);
    const items = weekItems.filter((item) => new Date(item.date).toDateString() === day.toDateString());
    return { day, items };
  });

  const recentActivities = sortByDateDesc<Activity>(
    state.activities.filter((activity) =>
      ['client', 'project', 'project_stage', 'project_deliverable', 'task', 'resource'].includes(activity.entityType),
    ),
    (activity) => activity.createdAt,
  ).slice(0, 6);

  const activeProjectRadar = sortByDateAsc<Project>(activeProjects, (project) => getProjectReferenceDate(project)).slice(0, 6);

  return {
    userRecord,
    clientRecord,
    activeClients,
    visibleProjects,
    activeProjects,
    productionProjects,
    activeDeliverables,
    deliveredDeliverables,
    deliverablesCompletionRatio,
    criticalProjectIds,
    onTrackPercent,
    productionPercent,
    reviewPercent,
    criticalPercent,
    upcomingProjects,
    projectStatusMetrics,
    projectStageCountRecord,
    projectDeliverableCountRecord,
    weekDays,
    recentActivities,
    activeProjectRadar,
  };
}

const statusOrder: Content['status'][] = ['idea', 'planned', 'production', 'ready', 'late', 'published'];

export function selectSocialDashboardViewModel(state: WorkspaceState) {
  const summary = getDashboardSummary(state);
  const userRecord = buildRecord(state.users);
  const clientRecord = buildRecord(state.clients);

  const activeContents = state.contents.filter((content) => content.status !== 'archived');
  const totalForBar = Math.max(activeContents.length, 1);
  const onTimePercent = Math.round(
    (activeContents.filter((content) => ['planned', 'published'].includes(content.status)).length / totalForBar) * 100,
  );
  const readyPercent = Math.round((summary.readyContents / totalForBar) * 100);
  const productionPercent = Math.round((summary.contentsInProgress / totalForBar) * 100);
  const latePercent = Math.round((summary.lateContents / totalForBar) * 100);

  const upcomingItems = sortByDateAsc<Content>(
    state.contents.filter((content) => !['archived', 'published'].includes(content.status)),
    (content) => content.publishDate ?? content.deadline,
  ).slice(0, 4);

  const statusMetrics = statusOrder.map((status) => ({
    status,
    value: state.contents.filter((content) => content.status === status).length,
  }));

  const campaignContentCountRecord = state.contents.reduce<Record<string, number>>((accumulator, content) => {
    if (!content.campaignId) return accumulator;
    accumulator[content.campaignId] = (accumulator[content.campaignId] ?? 0) + 1;
    return accumulator;
  }, {});

  const weekDays = Array.from({ length: 5 }, (_, index) => {
    const day = addDays(startOfWeek(new Date(), state.settings.weekStartsOn), index);
    const items = summary.weeklyContents.filter((content) => {
      const referenceDate = new Date(content.publishDate ?? content.deadline);
      return referenceDate.toDateString() === day.toDateString();
    });
    return { day, items };
  });

  const recentActivities = sortByDateDesc<Activity>(state.activities, (activity) => activity.createdAt).slice(0, 6);

  return {
    summary,
    userRecord,
    clientRecord,
    activeContents,
    onTimePercent,
    readyPercent,
    productionPercent,
    latePercent,
    upcomingItems,
    statusMetrics,
    campaignContentCountRecord,
    weekDays,
    recentActivities,
  };
}
