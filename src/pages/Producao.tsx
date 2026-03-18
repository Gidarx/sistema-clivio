import React, { useEffect, useMemo, useState } from 'react';
import { Archive, Film, FolderKanban, Plus, Search, TimerReset } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Activity, Project, ProjectDeliverable, ProjectStage, Resource, Task } from '../types';
import { ProjectDeliverableForm } from '../components/forms/ProjectDeliverableForm';
import { ProjectStageForm } from '../components/forms/ProjectStageForm';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useAppContext } from '../context/AppContext';
import {
  DELIVERABLE_STATUS_LABELS,
  ENTITY_TYPE_LABELS,
  formatDate,
  formatDateTime,
  formatRelativeDeadline,
  PROJECT_STAGE_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_KIND_LABELS,
} from '../utils/format';
import { buildRecord, getActivitiesForEntity, getRelatedTasks, getResourcesForEntity, sortByDateAsc, sortByDateDesc } from '../utils/workspace';

const STAGE_COLUMNS: Array<ProjectStage['status']> = ['pending', 'in_progress', 'late', 'completed', 'paused'];

type StageModalState =
  | { mode: 'create' }
  | { mode: 'edit'; stageId: string }
  | null;

type DeliverableModalState =
  | { mode: 'create' }
  | { mode: 'edit'; deliverableId: string }
  | null;

type ProductionFocusState =
  | { entityType: 'project_stage'; entityId: string }
  | { entityType: 'project_deliverable'; entityId: string }
  | null;

type ProductionInspectorTab = 'overview' | 'resources' | 'activity' | 'tasks';

function getStageTone(status: ProjectStage['status']): 'amber' | 'blue' | 'green' | 'red' | 'slate' {
  if (status === 'completed') return 'green';
  if (status === 'in_progress') return 'blue';
  if (status === 'late') return 'red';
  if (status === 'paused') return 'slate';
  return 'amber';
}

function getDeliverableTone(status: ProjectDeliverable['status']): 'amber' | 'blue' | 'green' | 'red' {
  if (status === 'approved' || status === 'delivered') return 'green';
  if (status === 'in_review') return 'blue';
  if (status === 'rejected') return 'red';
  return 'amber';
}

function isLateStage(stage: ProjectStage) {
  if (stage.status === 'late') return true;
  if (!stage.endDate || ['completed', 'paused'].includes(stage.status)) return false;
  return new Date(stage.endDate).getTime() < Date.now();
}

function isUpcomingDeliverable(deliverable: ProjectDeliverable) {
  if (!deliverable.deliveryDate || ['approved', 'delivered'].includes(deliverable.status)) return false;
  const diff = new Date(deliverable.deliveryDate).getTime() - Date.now();
  return diff >= 0 && diff <= 604_800_000;
}

export default function Producao() {
  const navigate = useNavigate();
  const {
    state,
    addProjectStage,
    updateProjectStage,
    archiveProjectStage,
    addProjectDeliverable,
    updateProjectDeliverable,
    archiveProjectDeliverable,
    openResource,
  } = useAppContext();

  const [query, setQuery] = useState('');
  const [projectFilter, setProjectFilter] = useState<'all' | string>('all');
  const [stageStatusFilter, setStageStatusFilter] = useState<'all' | ProjectStage['status']>('all');
  const [deliverableStatusFilter, setDeliverableStatusFilter] = useState<'all' | ProjectDeliverable['status']>('all');
  const [stageModal, setStageModal] = useState<StageModalState>(null);
  const [deliverableModal, setDeliverableModal] = useState<DeliverableModalState>(null);
  const [focusedEntity, setFocusedEntity] = useState<ProductionFocusState>(null);
  const [inspectorTab, setInspectorTab] = useState<ProductionInspectorTab>('overview');

  const activeProjects = useMemo(
    () =>
      sortByDateAsc<Project>(
        state.projects.filter((project) => project.status !== 'archived' && !project.archivedAt),
        (project) => project.deliveryDate ?? project.endDate ?? project.startDate,
      ),
    [state.projects],
  );

  const projectRecord = useMemo(() => buildRecord(activeProjects), [activeProjects]);
  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);

  const filteredStages = useMemo(
    () =>
      sortByDateAsc<ProjectStage>(
        state.projectStages.filter((stage) => {
          if (stage.archivedAt) return false;
          const project = projectRecord[stage.projectId];
          if (!project) return false;

          const client = clientRecord[project.clientId];
          const assignee = userRecord[stage.assigneeId ?? ''];
          const matchesProject = projectFilter === 'all' || stage.projectId === projectFilter;
          const matchesStatus = stageStatusFilter === 'all' || stage.status === stageStatusFilter;
          const haystack = [
            stage.name,
            stage.stageType,
            stage.notes ?? '',
            project.name,
            client?.name ?? '',
            assignee?.name ?? '',
          ]
            .join(' ')
            .toLowerCase();
          const matchesQuery = !query.trim() || haystack.includes(query.toLowerCase());
          return matchesProject && matchesStatus && matchesQuery;
        }),
        (stage) => stage.endDate ?? stage.startDate,
      ),
    [clientRecord, projectFilter, projectRecord, query, stageStatusFilter, state.projectStages, userRecord],
  );

  const filteredDeliverables = useMemo(
    () =>
      sortByDateAsc<ProjectDeliverable>(
        state.projectDeliverables.filter((deliverable) => {
          if (deliverable.archivedAt) return false;
          const project = projectRecord[deliverable.projectId];
          if (!project) return false;

          const client = clientRecord[project.clientId];
          const matchesProject = projectFilter === 'all' || deliverable.projectId === projectFilter;
          const matchesStatus =
            deliverableStatusFilter === 'all' || deliverable.status === deliverableStatusFilter;
          const haystack = [
            deliverable.name,
            deliverable.format,
            `v${deliverable.version}`,
            project.name,
            client?.name ?? '',
          ]
            .join(' ')
            .toLowerCase();
          const matchesQuery = !query.trim() || haystack.includes(query.toLowerCase());
          return matchesProject && matchesStatus && matchesQuery;
        }),
        (deliverable) => deliverable.deliveryDate ?? deliverable.updatedAt ?? deliverable.createdAt,
      ),
    [clientRecord, deliverableStatusFilter, projectFilter, projectRecord, query, state.projectDeliverables],
  );

  const groupedStages = useMemo(
    () =>
      STAGE_COLUMNS.reduce<Record<ProjectStage['status'], ProjectStage[]>>(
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
      ),
    [filteredStages],
  );

  const visibleStageCount = filteredStages.filter((stage) => !['completed', 'paused'].includes(stage.status)).length;
  const lateStageCount = filteredStages.filter(isLateStage).length;
  const upcomingDeliveriesCount = filteredDeliverables.filter(isUpcomingDeliverable).length;
  const approvedDeliverablesCount = filteredDeliverables.filter((deliverable) => deliverable.status === 'approved').length;

  const selectedStage =
    stageModal?.mode === 'edit'
      ? state.projectStages.find((stage) => stage.id === stageModal.stageId)
      : undefined;
  const selectedDeliverable =
    deliverableModal?.mode === 'edit'
      ? state.projectDeliverables.find((deliverable) => deliverable.id === deliverableModal.deliverableId)
      : undefined;

  const focusedStage =
    focusedEntity?.entityType === 'project_stage'
      ? state.projectStages.find((stage) => stage.id === focusedEntity.entityId)
      : undefined;
  const focusedDeliverable =
    focusedEntity?.entityType === 'project_deliverable'
      ? state.projectDeliverables.find((deliverable) => deliverable.id === focusedEntity.entityId)
      : undefined;

  const focusedProject =
    projectRecord[focusedStage?.projectId ?? focusedDeliverable?.projectId ?? ''];
  const focusedClient = clientRecord[focusedProject?.clientId ?? ''];
  const focusedAssignee =
    userRecord[focusedStage?.assigneeId ?? focusedProject?.assigneeId ?? ''];

  const focusedResources = useMemo(
    () =>
      focusedEntity
        ? getResourcesForEntity(state.resources, focusedEntity.entityType, focusedEntity.entityId)
        : [],
    [focusedEntity, state.resources],
  );

  const focusedActivities = useMemo(
    () =>
      focusedEntity
        ? sortByDateDesc<Activity>(
            getActivitiesForEntity(state.activities, focusedEntity.entityType, focusedEntity.entityId),
            (activity) => activity.createdAt,
          )
        : [],
    [focusedEntity, state.activities],
  );

  const focusedTasks = useMemo(() => {
    if (!focusedEntity) return [];
    const taskEntityType =
      focusedEntity.entityType === 'project_stage' ? 'project_stage' : 'project_deliverable';

    return sortByDateAsc<Task>(
      getRelatedTasks(state.tasks, focusedEntity.entityId, taskEntityType),
      (task) => task.deadline,
    );
  }, [focusedEntity, state.tasks]);

  const openProjects = activeProjects.filter((project) => project.status !== 'delivered');
  const defaultProjectId = projectFilter === 'all' ? undefined : projectFilter;
  const projectList = activeProjects.length ? activeProjects : state.projects;

  useEffect(() => {
    if (focusedEntity) {
      const stillVisible =
        focusedEntity.entityType === 'project_stage'
          ? filteredStages.some((stage) => stage.id === focusedEntity.entityId)
          : filteredDeliverables.some((deliverable) => deliverable.id === focusedEntity.entityId);

      if (stillVisible) return;
    }

    if (filteredStages.length) {
      setFocusedEntity({ entityType: 'project_stage', entityId: filteredStages[0].id });
      return;
    }

    if (filteredDeliverables.length) {
      setFocusedEntity({ entityType: 'project_deliverable', entityId: filteredDeliverables[0].id });
      return;
    }

    setFocusedEntity(null);
  }, [filteredDeliverables, filteredStages, focusedEntity]);

  const deliverablesByProject = useMemo(
    () =>
      sortByDateDesc<Project>(
        activeProjects.filter((project) =>
          filteredDeliverables.some((deliverable) => deliverable.projectId === project.id),
        ),
        (project) => project.deliveryDate ?? project.endDate ?? project.startDate,
      ),
    [activeProjects, filteredDeliverables],
  );

  const focusedLabel = focusedStage?.name ?? focusedDeliverable?.name ?? '';
  const focusedStatusLabel = focusedStage
    ? PROJECT_STAGE_STATUS_LABELS[focusedStage.status]
    : focusedDeliverable
      ? DELIVERABLE_STATUS_LABELS[focusedDeliverable.status]
      : '';
  const focusedStatusTone: 'amber' | 'blue' | 'green' | 'red' | 'slate' = focusedStage
    ? getStageTone(focusedStage.status)
    : focusedDeliverable
      ? getDeliverableTone(focusedDeliverable.status)
      : 'slate';
  const focusedDeadlineLabel = focusedStage
    ? focusedStage.endDate
      ? `Prazo ${formatDateTime(focusedStage.endDate)}`
      : 'Sem prazo final'
    : focusedDeliverable
      ? focusedDeliverable.deliveryDate
        ? `Entrega ${formatDateTime(focusedDeliverable.deliveryDate)}`
        : 'Sem entrega prevista'
      : '';

  if (!activeProjects.length) {
    return (
      <div className="space-y-6">
        <OperationalHero
          eyebrow="Fluxo audiovisual"
          title="Produção"
          description="Esta trilha concentra prazos, ownership, entregas e gargalos do modo filmmaker."
          metrics={[
            {
              label: 'Projetos ativos',
              value: 0,
              description: 'Crie o primeiro projeto para abrir o pipeline operacional.',
            },
            {
              label: 'Etapas abertas',
              value: 0,
              description: 'Ainda não há etapas em andamento.',
            },
            {
              label: 'Entregas próximas',
              value: 0,
              description: 'Nenhum entregável foi planejado até aqui.',
            },
          ]}
        />

        <EmptyState
          title="Nenhum projeto filmmaker disponível"
          description="Crie um projeto no módulo de Projetos para começar a montar etapas, ownership e entregáveis."
          action={
            <button
              type="button"
              onClick={() => navigate('/app/projetos')}
              className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black"
            >
              Abrir Projetos
            </button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <OperationalHero
        eyebrow="Fluxo audiovisual"
        title="Produção"
        description="Acompanhe o pipeline real do filmmaker com etapas, donos, prazos e entregáveis organizados por projeto."
        action={
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setStageModal({ mode: 'create' })}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
            >
              <Plus className="h-4 w-4" />
              Nova etapa
            </button>
            <button
              type="button"
              onClick={() => setDeliverableModal({ mode: 'create' })}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <Plus className="h-4 w-4" />
              Novo entregável
            </button>
          </div>
        }
        metrics={[
          {
            label: 'Etapas em aberto',
            value: visibleStageCount,
            description: 'Itens que ainda exigem produção, revisão ou decisão.',
          },
          {
            label: 'Atrasos',
            value: lateStageCount,
            description: 'Etapas vencidas ou explicitamente marcadas como atrasadas.',
            tone: 'alert',
          },
          {
            label: 'Entregas próximas',
            value: upcomingDeliveriesCount,
            description: 'Entregáveis previstos para os próximos 7 dias.',
            tone: 'accent',
          },
        ]}
        sectionClassName="gap-4 xl:grid-cols-[minmax(0,1.15fr)_360px]"
        aside={
          <>
            <Card className="p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink)]">Radar de entregas</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    {approvedDeliverablesCount} entregável(is) já passaram por aprovação.
                  </p>
                </div>
                <Film className="h-5 w-5 text-[var(--color-text-muted)]" />
              </div>
              <div className="mt-4 space-y-3">
                {filteredDeliverables.slice(0, 4).map((deliverable) => {
                  const project = projectRecord[deliverable.projectId];
                  return (
                    <button
                      key={deliverable.id}
                      type="button"
                      onClick={() => setDeliverableModal({ mode: 'edit', deliverableId: deliverable.id })}
                      className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface-soft)] px-4 py-3 text-left transition hover:bg-white"
                    >
                      <div>
                        <p className="font-medium text-[var(--color-ink)]">{deliverable.name}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {project?.name ?? 'Projeto removido'} - {formatDate(deliverable.deliveryDate)}
                        </p>
                      </div>
                      <Badge tone={getDeliverableTone(deliverable.status)}>
                        {DELIVERABLE_STATUS_LABELS[deliverable.status]}
                      </Badge>
                    </button>
                  );
                })}
                {!filteredDeliverables.length ? (
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Nenhum entregável no filtro atual.
                  </p>
                ) : null}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[var(--color-ink)]">Projetos em fluxo</p>
                  <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">
                    Ajuste o recorte do pipeline sem sair da operação.
                  </p>
                </div>
                <FolderKanban className="h-5 w-5 text-[var(--color-text-muted)]" />
              </div>
              <div className="mt-4 space-y-3">
                {openProjects.slice(0, 5).map((project) => {
                  const stageCount = state.projectStages.filter(
                    (stage) => stage.projectId === project.id && !stage.archivedAt,
                  ).length;
                  const deliverableCount = state.projectDeliverables.filter(
                    (deliverable) => deliverable.projectId === project.id && !deliverable.archivedAt,
                  ).length;

                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => setProjectFilter(project.id)}
                      className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-white px-4 py-3 text-left transition hover:border-[var(--color-ink)]"
                    >
                      <div>
                        <p className="font-medium text-[var(--color-ink)]">{project.name}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                          {PROJECT_STATUS_LABELS[project.status]} - {stageCount} etapa(s) - {deliverableCount} entregável(is)
                        </p>
                      </div>
                      <span className="text-xs text-[var(--color-text-muted)]">{formatDate(project.deliveryDate)}</span>
                    </button>
                  );
                })}
              </div>
              {projectFilter !== 'all' ? (
                <button
                  type="button"
                  onClick={() => setProjectFilter('all')}
                  className="mt-4 rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
                >
                  Limpar filtro de projeto
                </button>
              ) : null}
            </Card>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_360px]">
        <div className="space-y-4">
          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px_220px_220px]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por etapa, entregável, projeto ou responsável"
                  className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-ink)]"
                />
              </label>
              <select
                value={projectFilter}
                onChange={(event) => setProjectFilter(event.target.value)}
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]"
              >
                <option value="all">Todos os projetos</option>
                {activeProjects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
              <select
                value={stageStatusFilter}
                onChange={(event) => setStageStatusFilter(event.target.value as typeof stageStatusFilter)}
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]"
              >
                <option value="all">Todas as etapas</option>
                {Object.entries(PROJECT_STAGE_STATUS_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
              <select
                value={deliverableStatusFilter}
                onChange={(event) =>
                  setDeliverableStatusFilter(event.target.value as typeof deliverableStatusFilter)
                }
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]"
              >
                <option value="all">Todos os entregáveis</option>
                {Object.entries(DELIVERABLE_STATUS_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-medium text-[var(--color-ink)]">Pipeline de etapas</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Colunas por status para leitura rápida de gargalos, ownership e próximos passos.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface-soft)] px-4 py-2 text-sm text-[var(--color-text-muted)]">
                <TimerReset className="h-4 w-4" />
                {filteredStages.length} etapa(s) no recorte atual
              </div>
            </div>

            {filteredStages.length ? (
              <div className="mt-6 overflow-x-auto">
                <div className="grid min-w-[1040px] gap-4 xl:min-w-0 xl:grid-cols-5">
                  {STAGE_COLUMNS.map((status) => (
                    <div
                      key={status}
                      className="rounded-[26px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] p-4"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[var(--color-ink)]">
                            {PROJECT_STAGE_STATUS_LABELS[status]}
                          </p>
                          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                            {groupedStages[status].length} etapa(s)
                          </p>
                        </div>
                        <Badge tone={getStageTone(status)}>{PROJECT_STAGE_STATUS_LABELS[status]}</Badge>
                      </div>

                      <div className="mt-4 space-y-3">
                        {groupedStages[status].length ? (
                          groupedStages[status].map((stage) => {
                            const project = projectRecord[stage.projectId];
                            const client = clientRecord[project?.clientId ?? ''];
                            const assignee = userRecord[stage.assigneeId ?? ''];

                            return (
                              <div
                                key={stage.id}
                                className={`rounded-[22px] border bg-white p-4 shadow-sm transition ${
                                  focusedEntity?.entityType === 'project_stage' && focusedEntity.entityId === stage.id
                                    ? 'border-[var(--color-ink)] shadow-[0_16px_36px_rgba(33,33,33,0.12)]'
                                    : 'border-white/70'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <p className="font-semibold text-[var(--color-ink)]">{stage.name}</p>
                                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                                      {project?.name ?? 'Projeto removido'} - {stage.stageType}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setFocusedEntity({ entityType: 'project_stage', entityId: stage.id });
                                        setInspectorTab('overview');
                                      }}
                                      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                                        focusedEntity?.entityType === 'project_stage' && focusedEntity.entityId === stage.id
                                          ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                                          : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]'
                                      }`}
                                    >
                                      {focusedEntity?.entityType === 'project_stage' && focusedEntity.entityId === stage.id ? 'Em foco' : 'Foco'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setStageModal({ mode: 'edit', stageId: stage.id })}
                                      className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
                                    >
                                      Editar
                                    </button>
                                  </div>
                                </div>

                                <div className="mt-4 space-y-2 text-xs text-[var(--color-text-muted)]">
                                  <p>{client?.name ?? 'Cliente removido'}</p>
                                  <p>{assignee?.name ?? 'Sem responsável'}</p>
                                  <p>{stage.endDate ? `Prazo ${formatDateTime(stage.endDate)}` : 'Sem prazo final'}</p>
                                  <p>{stage.endDate ? formatRelativeDeadline(stage.endDate) : 'Defina um prazo para monitorar alerta'}</p>
                                </div>

                                <div className="mt-4 flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => navigate(`/app/projetos/${stage.projectId}`)}
                                    className="rounded-full bg-[var(--color-ink)] px-3 py-2 text-xs font-medium text-white transition hover:bg-black"
                                  >
                                    Abrir projeto
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => archiveProjectStage(stage.id)}
                                    className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-2 text-xs font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger-ink)]"
                                  >
                                    <Archive className="h-3.5 w-3.5" />
                                    Arquivar
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        ) : (
                          <div className="rounded-[22px] border border-dashed border-[var(--color-border)] bg-white/60 p-4 text-sm text-[var(--color-text-muted)]">
                            Nenhuma etapa nesta coluna.
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState
                title="Nenhuma etapa encontrada"
                description="Crie a primeira etapa do pipeline ou ajuste os filtros para recuperar o recorte operacional."
                action={
                  <button
                    type="button"
                    onClick={() => setStageModal({ mode: 'create' })}
                    className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black"
                  >
                    Criar etapa
                  </button>
                }
              />
            )}
          </Card>

          <Card className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-medium text-[var(--color-ink)]">Entregáveis</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Versões, previsões de entrega e status de aprovação centralizados no mesmo fluxo.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeliverableModal({ mode: 'create' })}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
              >
                <Plus className="h-4 w-4" />
                Novo entregável
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {filteredDeliverables.length ? (
                filteredDeliverables.map((deliverable) => {
                  const project = projectRecord[deliverable.projectId];
                  const client = clientRecord[project?.clientId ?? ''];

                  return (
                    <div
                      key={deliverable.id}
                      className={`rounded-[24px] border bg-[var(--color-surface-soft)] p-4 transition ${
                        focusedEntity?.entityType === 'project_deliverable' && focusedEntity.entityId === deliverable.id
                          ? 'border-[var(--color-ink)] shadow-[0_16px_36px_rgba(33,33,33,0.1)]'
                          : 'border-[var(--color-border)]'
                      }`}
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[var(--color-ink)]">{deliverable.name}</p>
                            <Badge tone={getDeliverableTone(deliverable.status)}>
                              {DELIVERABLE_STATUS_LABELS[deliverable.status]}
                            </Badge>
                          </div>
                          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            {project?.name ?? 'Projeto removido'} - {client?.name ?? 'Cliente removido'}
                          </p>
                          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                            {deliverable.format} - v{deliverable.version}
                          </p>
                        </div>

                        <div className="grid gap-2 text-sm text-[var(--color-text-muted)] lg:text-right">
                          <p>{deliverable.deliveryDate ? `Entrega ${formatDateTime(deliverable.deliveryDate)}` : 'Sem entrega prevista'}</p>
                          <p>{deliverable.approvedAt ? `Aprovado em ${formatDateTime(deliverable.approvedAt)}` : 'Aguardando aprovação'}</p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFocusedEntity({
                              entityType: 'project_deliverable',
                              entityId: deliverable.id,
                            });
                            setInspectorTab('overview');
                          }}
                          className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                            focusedEntity?.entityType === 'project_deliverable' &&
                            focusedEntity.entityId === deliverable.id
                              ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                              : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-white hover:text-[var(--color-ink)]'
                          }`}
                        >
                          {focusedEntity?.entityType === 'project_deliverable' &&
                          focusedEntity.entityId === deliverable.id
                            ? 'Em foco'
                            : 'Foco'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeliverableModal({ mode: 'edit', deliverableId: deliverable.id })
                          }
                          className="rounded-full bg-[var(--color-ink)] px-4 py-2 text-xs font-medium text-white transition hover:bg-black"
                        >
                          Editar entregável
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/app/projetos/${deliverable.projectId}`)}
                          className="rounded-full border border-[var(--color-border)] px-4 py-2 text-xs font-medium text-[var(--color-text-muted)] transition hover:bg-white hover:text-[var(--color-ink)]"
                        >
                          Abrir projeto
                        </button>
                        <button
                          type="button"
                          onClick={() => archiveProjectDeliverable(deliverable.id)}
                          className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-4 py-2 text-xs font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger-ink)]"
                        >
                          <Archive className="h-3.5 w-3.5" />
                          Arquivar
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <EmptyState
                  title="Nenhum entregável encontrado"
                  description="Crie o primeiro pacote de entrega para acompanhar versão, revisão e aprovação."
                  action={
                    <button
                      type="button"
                      onClick={() => setDeliverableModal({ mode: 'create' })}
                      className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black"
                    >
                      Criar entregável
                    </button>
                  }
                />
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-medium text-[var(--color-ink)]">Contexto em foco</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Arquivos, atividade e tarefas do item selecionado no pipeline.
                </p>
              </div>
              {focusedEntity ? <Badge tone="slate">{ENTITY_TYPE_LABELS[focusedEntity.entityType]}</Badge> : null}
            </div>

            {focusedEntity ? (
              <>
                <div className="mt-4 rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[var(--color-ink)]">{focusedLabel}</p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                        {focusedProject?.name ?? 'Projeto removido'} - {focusedClient?.name ?? 'Cliente removido'}
                      </p>
                    </div>
                    <Badge tone={focusedStatusTone}>{focusedStatusLabel}</Badge>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-[var(--color-text-muted)]">
                    <p>{focusedDeadlineLabel}</p>
                    <p>{focusedAssignee?.name ?? 'Sem responsável definido'}</p>
                    {focusedStage?.stageType ? <p>{focusedStage.stageType}</p> : null}
                    {focusedDeliverable ? <p>{focusedDeliverable.format} - v{focusedDeliverable.version}</p> : null}
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-[18px] bg-white px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Arquivos</p>
                      <p className="mt-2 text-2xl font-light text-[var(--color-ink)]">{focusedResources.length}</p>
                    </div>
                    <div className="rounded-[18px] bg-white px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Atividade</p>
                      <p className="mt-2 text-2xl font-light text-[var(--color-ink)]">{focusedActivities.length}</p>
                    </div>
                    <div className="rounded-[18px] bg-white px-3 py-3">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Tarefas</p>
                      <p className="mt-2 text-2xl font-light text-[var(--color-ink)]">{focusedTasks.length}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {focusedProject ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/app/projetos/${focusedProject.id}`)}
                        className="rounded-full bg-[var(--color-ink)] px-4 py-2 text-sm font-medium text-white transition hover:bg-black"
                      >
                        Abrir projeto
                      </button>
                    ) : null}
                    {focusedStage ? (
                      <button
                        type="button"
                        onClick={() => setStageModal({ mode: 'edit', stageId: focusedStage.id })}
                        className="rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-white hover:text-[var(--color-ink)]"
                      >
                        Editar etapa
                      </button>
                    ) : null}
                    {focusedDeliverable ? (
                      <button
                        type="button"
                        onClick={() => setDeliverableModal({ mode: 'edit', deliverableId: focusedDeliverable.id })}
                        className="rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-white hover:text-[var(--color-ink)]"
                      >
                        Editar entregável
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  {(['overview', 'resources', 'activity', 'tasks'] as ProductionInspectorTab[]).map((tab) => {
                    const label =
                      tab === 'overview'
                        ? 'Visão geral'
                        : tab === 'resources'
                          ? `Arquivos (${focusedResources.length})`
                          : tab === 'activity'
                            ? `Atividade (${focusedActivities.length})`
                            : `Tarefas (${focusedTasks.length})`;

                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setInspectorTab(tab)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                          inspectorTab === tab
                            ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                            : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 space-y-3">
                  {inspectorTab === 'overview' ? (
                    <>
                      <div className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-sm text-[var(--color-text-muted)]">
                        <p>Use os filtros acima para trocar o recorte e clique em outra etapa ou entregável para mudar o contexto em foco.</p>
                      </div>
                      {focusedResources.slice(0, 2).map((resource) => (
                        <button
                          key={resource.id}
                          type="button"
                          onClick={() => void openResource(resource)}
                          className="flex w-full items-start justify-between gap-4 rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
                        >
                          <div>
                            <p className="font-semibold text-[var(--color-ink)]">{resource.name}</p>
                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                              {RESOURCE_KIND_LABELS[resource.kind]} - {RESOURCE_CATEGORY_LABELS[resource.category]}
                            </p>
                          </div>
                          <span className="text-xs text-[var(--color-text-muted)]">Abrir</span>
                        </button>
                      ))}
                      {focusedActivities.slice(0, 2).map((activity) => (
                        <div
                          key={activity.id}
                          className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4"
                        >
                          <p className="font-semibold text-[var(--color-ink)]">{activity.title}</p>
                          <p className="mt-1 text-sm text-[var(--color-text-muted)]">{activity.description}</p>
                          <p className="mt-2 text-xs text-[var(--color-text-muted)]">{formatDateTime(activity.createdAt)}</p>
                        </div>
                      ))}
                      {!focusedResources.length && !focusedActivities.length && !focusedTasks.length ? (
                        <p className="text-sm text-[var(--color-text-muted)]">Nenhum item relacionado diretamente a este contexto ainda.</p>
                      ) : null}
                    </>
                  ) : null}

                  {inspectorTab === 'resources' ? (
                    focusedResources.length ? (
                      focusedResources.map((resource) => (
                        <button
                          key={resource.id}
                          type="button"
                          onClick={() => void openResource(resource)}
                          className="flex w-full items-start justify-between gap-4 rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
                        >
                          <div>
                            <p className="font-semibold text-[var(--color-ink)]">{resource.name}</p>
                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                              {RESOURCE_KIND_LABELS[resource.kind]} - {RESOURCE_CATEGORY_LABELS[resource.category]}
                            </p>
                          </div>
                          <span className="text-xs text-[var(--color-text-muted)]">{formatDateTime(resource.createdAt)}</span>
                        </button>
                      ))
                    ) : (
                      <p className="text-sm text-[var(--color-text-muted)]">Nenhum arquivo vinculado diretamente a este item.</p>
                    )
                  ) : null}

                  {inspectorTab === 'activity' ? (
                    focusedActivities.length ? (
                      focusedActivities.map((activity) => (
                        <div
                          key={activity.id}
                          className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-semibold text-[var(--color-ink)]">{activity.title}</p>
                              <p className="mt-1 text-sm text-[var(--color-text-muted)]">{activity.description}</p>
                            </div>
                            <span className="text-xs text-[var(--color-text-muted)]">{formatDateTime(activity.createdAt)}</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-[var(--color-text-muted)]">Nenhuma atividade registrada para este contexto.</p>
                    )
                  ) : null}

                  {inspectorTab === 'tasks' ? (
                    focusedTasks.length ? (
                      focusedTasks.map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => navigate(`/app/tarefas?taskId=${task.id}`)}
                          className="flex w-full items-start justify-between gap-4 rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
                        >
                          <div>
                            <p className="font-semibold text-[var(--color-ink)]">{task.title}</p>
                            <p className="mt-1 text-sm text-[var(--color-text-muted)]">{task.description || 'Sem descrição detalhada.'}</p>
                          </div>
                          <span className="text-xs text-[var(--color-text-muted)]">{formatDateTime(task.deadline)}</span>
                        </button>
                      ))
                    ) : (
                      <p className="text-sm text-[var(--color-text-muted)]">Nenhuma tarefa vinculada diretamente a este item.</p>
                    )
                  ) : null}
                </div>
              </>
            ) : (
              <div className="mt-4 rounded-[24px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-sm text-[var(--color-text-muted)]">
                Selecione uma etapa ou entregável no pipeline para abrir arquivos, histórico e tarefas relacionadas.
              </div>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-medium text-[var(--color-ink)]">Resumo por projeto</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Leitura rápida de ownership, volume em fila e prazo final.
                </p>
              </div>
              <Film className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>

            <div className="mt-4 space-y-3">
              {deliverablesByProject.length ? (
                deliverablesByProject.map((project) => {
                  const client = clientRecord[project.clientId];
                  const stages = state.projectStages.filter(
                    (stage) => stage.projectId === project.id && !stage.archivedAt,
                  );
                  const deliverables = state.projectDeliverables.filter(
                    (deliverable) => deliverable.projectId === project.id && !deliverable.archivedAt,
                  );

                  return (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => navigate(`/app/projetos/${project.id}`)}
                      className="w-full rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[var(--color-ink)]">{project.name}</p>
                          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                            {client?.name ?? 'Cliente removido'} - {PROJECT_STATUS_LABELS[project.status]}
                          </p>
                        </div>
                        <span className="text-xs text-[var(--color-text-muted)]">
                          {formatDate(project.deliveryDate ?? project.endDate)}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-[18px] bg-white px-3 py-3">
                          <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                            Etapas
                          </p>
                          <p className="mt-2 text-2xl font-light text-[var(--color-ink)]">{stages.length}</p>
                        </div>
                        <div className="rounded-[18px] bg-white px-3 py-3">
                          <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                            Atrasos
                          </p>
                          <p className="mt-2 text-2xl font-light text-[var(--color-ink)]">
                            {stages.filter(isLateStage).length}
                          </p>
                        </div>
                        <div className="rounded-[18px] bg-white px-3 py-3">
                          <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                            Entregáveis
                          </p>
                          <p className="mt-2 text-2xl font-light text-[var(--color-ink)]">
                            {deliverables.length}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="text-sm text-[var(--color-text-muted)]">
                  Nenhum projeto com entregáveis no recorte atual.
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={stageModal !== null}
        title={stageModal?.mode === 'edit' ? 'Editar etapa' : 'Nova etapa'}
        description="Defina a etapa, o projeto dono, o responsável e o prazo operacional."
        onClose={() => setStageModal(null)}
      >
        <ProjectStageForm
          initialValues={selectedStage}
          projects={projectList}
          users={state.users}
          defaultProjectId={defaultProjectId}
          onCancel={() => setStageModal(null)}
          onSubmit={async (values) => {
            if (stageModal?.mode === 'edit' && selectedStage) {
              updateProjectStage(selectedStage.id, values);
            } else {
              addProjectStage(values);
            }
            setStageModal(null);
          }}
        />
      </Modal>

      <Modal
        open={deliverableModal !== null}
        title={deliverableModal?.mode === 'edit' ? 'Editar entregável' : 'Novo entregável'}
        description="Controle a versão, a previsão de entrega e o status de aprovação de cada pacote final."
        onClose={() => setDeliverableModal(null)}
      >
        <ProjectDeliverableForm
          initialValues={selectedDeliverable}
          projects={projectList}
          defaultProjectId={defaultProjectId}
          onCancel={() => setDeliverableModal(null)}
          onSubmit={async (values) => {
            if (deliverableModal?.mode === 'edit' && selectedDeliverable) {
              updateProjectDeliverable(selectedDeliverable.id, values);
            } else {
              addProjectDeliverable(values);
            }
            setDeliverableModal(null);
          }}
        />
      </Modal>
    </div>
  );
}
