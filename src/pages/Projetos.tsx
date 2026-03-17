import React, { useMemo, useState } from 'react';
import { Archive, ArrowUpRight, Film, FolderKanban, Plus, Search } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Activity, Project, ProjectDeliverable, ProjectStage, Resource, Task } from '../types';
import { ProjectForm } from '../components/forms/ProjectForm';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useAppContext } from '../context/AppContext';
import { formatDate, formatDateTime, PROJECT_STATUS_LABELS } from '../utils/format';
import { buildRecord, getActivitiesForEntity, getRelatedTasks, sortByDateAsc, sortByDateDesc } from '../utils/workspace';

function getStatusTone(status: Project['status']): 'slate' | 'amber' | 'green' | 'blue' {
  if (status === 'delivered') return 'green';
  if (status === 'production' || status === 'post_production') return 'blue';
  if (status === 'planning' || status === 'pre_production') return 'amber';
  return 'slate';
}

function isUpcomingProject(project: Project) {
  if (!project.deliveryDate || ['delivered', 'archived'].includes(project.status)) return false;
  const now = Date.now();
  const delivery = new Date(project.deliveryDate).getTime();
  const diff = delivery - now;
  return diff >= 0 && diff <= 1_209_600_000;
}

export default function Projetos() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const {
    state,
    addProject,
    updateProject,
    archiveProject,
    openResource,
  } = useAppContext();

  const [query, setQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | Project['status']>('all');
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);

  const selectedProject = state.projects.find((project) => project.id === projectId);
  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);

  const filteredProjects = useMemo(
    () =>
      sortByDateAsc<Project>(
        state.projects.filter((project) => {
          const matchesQuery =
            !query.trim() ||
            `${project.name} ${project.type} ${project.description} ${project.objective}`.toLowerCase().includes(query.toLowerCase());
          const matchesClient = clientFilter === 'all' || project.clientId === clientFilter;
          const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
          return matchesQuery && matchesClient && matchesStatus;
        }),
        (project) => project.deliveryDate ?? project.startDate,
      ),
    [clientFilter, query, state.projects, statusFilter],
  );

  const visibleProjects = useMemo(
    () =>
      sortByDateAsc<Project>(
        state.projects.filter((project) => project.status !== 'archived'),
        (project) => project.deliveryDate ?? project.startDate,
      ),
    [state.projects],
  );

  const activeProjects = state.projects.filter((project) => !['archived', 'delivered'].includes(project.status)).length;
  const productionProjects = state.projects.filter((project) => ['production', 'post_production'].includes(project.status)).length;
  const upcomingDeliveries = state.projects.filter(isUpcomingProject).length;

  const selectedProjectStages = selectedProject
    ? sortByDateAsc<ProjectStage>(
        state.projectStages.filter((stage) => stage.projectId === selectedProject.id && !stage.archivedAt),
        (stage) => stage.endDate ?? stage.startDate,
      )
    : [];
  const selectedProjectDeliverables = selectedProject
    ? sortByDateAsc<ProjectDeliverable>(
        state.projectDeliverables.filter((deliverable) => deliverable.projectId === selectedProject.id && !deliverable.archivedAt),
        (deliverable) => deliverable.deliveryDate,
      )
    : [];
  const selectedProjectTasks = selectedProject
    ? sortByDateAsc<Task>(getRelatedTasks(state.tasks, selectedProject.id, 'project'), (task) => task.deadline)
    : [];
  const selectedProjectResources = useMemo(() => {
    if (!selectedProject) return [];

    const stageIds = new Set(selectedProjectStages.map((stage) => stage.id));
    const deliverableIds = new Set(selectedProjectDeliverables.map((deliverable) => deliverable.id));

    return sortByDateDesc<Resource>(
      state.resources.filter((resource) => {
        if (resource.archivedAt) return false;
        if (resource.entityType === 'project') return resource.entityId === selectedProject.id;
        if (resource.entityType === 'project_stage') return stageIds.has(resource.entityId);
        if (resource.entityType === 'project_deliverable') return deliverableIds.has(resource.entityId);
        return false;
      }),
      (resource) => resource.createdAt,
    );
  }, [selectedProject, selectedProjectDeliverables, selectedProjectStages, state.resources]);
  const selectedProjectActivities = selectedProject
    ? sortByDateDesc<Activity>(getActivitiesForEntity(state.activities, 'project', selectedProject.id), (activity) => activity.createdAt)
    : [];

  const handleArchive = (targetProjectId: string) => {
    archiveProject(targetProjectId);
  };

  const renderResourceCard = (resource: Resource) => (
    <button
      key={resource.id}
      type="button"
      onClick={() => void openResource(resource)}
      className="flex w-full items-start justify-between gap-4 rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
    >
      <div>
        <p className="font-semibold text-[var(--color-ink)]">{resource.name}</p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">{resource.kind === 'file' ? 'Arquivo' : 'Link'} • {resource.category}</p>
      </div>
      <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--color-text-muted)]" />
    </button>
  );

  return (
    <div className="space-y-4">
      <div className={selectedProject ? 'grid items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_380px]' : 'grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]'}>
        <div className="space-y-4">
          <OperationalHero
            eyebrow="Pipeline de projetos"
            title="Projetos"
            description="Organize briefings audiovisuais, responsáveis, prazos e entregas num fluxo próprio para filmmaker, sem forçar a lógica editorial de campanhas."
            action={
              <button
                type="button"
                onClick={() => setModalMode('create')}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
              >
                <Plus className="h-4 w-4" />
                Novo projeto
              </button>
            }
            metrics={[
              {
                label: 'Projetos ativos',
                value: activeProjects,
                description: 'Briefings em andamento, em produção ou em pós-produção.',
              },
              {
                label: 'Em produção',
                value: productionProjects,
                description: 'Itens que já entraram em captação, edição ou refinamento.',
                tone: 'accent',
              },
              {
                label: 'Entregas próximas',
                value: upcomingDeliveries,
                description: 'Projetos com entrega prevista nos próximos 14 dias.',
              },
            ]}
            sectionClassName="gap-0 xl:grid-cols-1"
            heroClassName="p-7"
          />

          <div className="space-y-5">
            <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_220px]">
                <label className="relative">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                  <input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Buscar por nome, tipo, briefing ou objetivo"
                    className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
                <select value={clientFilter} onChange={(event) => setClientFilter(event.target.value)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                  <option value="all">Todos os clientes</option>
                  {state.clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                  <option value="all">Todos os status</option>
                  {Object.entries(PROJECT_STATUS_LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredProjects.length ? (
              <div className="space-y-4">
                {filteredProjects.map((project) => {
                  const stageCount = state.projectStages.filter((stage) => stage.projectId === project.id && !stage.archivedAt).length;
                  const deliverableCount = state.projectDeliverables.filter((deliverable) => deliverable.projectId === project.id && !deliverable.archivedAt).length;
                  const resourceCount = state.resources.filter((resource) => resource.entityType === 'project' && resource.entityId === project.id && !resource.archivedAt).length;

                  return (
                    <div key={project.id} className="group relative overflow-hidden rounded-[28px] border border-[var(--color-border-soft)] bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-[var(--color-ink)] hover:shadow-lg">
                      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
                        <div className="flex w-full min-w-[150px] shrink-0 flex-col justify-center rounded-[20px] border border-[var(--color-border-soft)]/50 bg-[var(--color-surface-soft)]/50 p-4 text-center lg:w-[170px]">
                          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-text-muted)] opacity-80">Entrega</p>
                          <p className="mt-2.5 font-semibold text-[13px] text-[var(--color-ink)]">{formatDate(project.deliveryDate ?? project.endDate ?? project.startDate)}</p>
                          <div className="my-1.5 flex justify-center">
                            <div className="h-4 w-px bg-[var(--color-border-soft)]" />
                          </div>
                          <p className="font-semibold text-[13px] text-[var(--color-ink)]">{PROJECT_STATUS_LABELS[project.status]}</p>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-xl font-semibold tracking-tight text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent-ink)]">{project.name}</h3>
                            <Badge tone={getStatusTone(project.status)}>{PROJECT_STATUS_LABELS[project.status]}</Badge>
                          </div>
                          <p className="mt-2 text-[13px] font-medium text-[var(--color-ink)] opacity-70">
                            {clientRecord[project.clientId]?.name ?? 'Cliente removido'} • {project.type}
                          </p>
                          <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                            {project.description || 'Sem descrição cadastrada.'}
                          </p>
                        </div>

                        <div className="flex w-full shrink-0 flex-col gap-4 border-t border-dashed border-[var(--color-border)] pt-5 lg:w-[260px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-70">Objetivo</p>
                            <p className="mt-1 line-clamp-2 text-[13px] font-medium leading-snug text-[var(--color-ink)]">{project.objective || 'Não definido'}</p>
                          </div>
                          <div className="flex items-end justify-between gap-4">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-70">Responsável</p>
                              <p className="mt-1 text-[13px] font-medium text-[var(--color-ink)]">{userRecord[project.assigneeId ?? '']?.name ?? 'Sem responsável'}</p>
                            </div>
                            <div className="text-right">
                              <span className="inline-flex h-6 items-center rounded-full bg-[var(--color-surface-soft)] px-2.5 text-[11px] font-bold text-[var(--color-text-muted)]">
                                {stageCount} etapas • {deliverableCount} entregáveis • {resourceCount} arquivos
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2 lg:flex-col lg:items-end">
                          <button type="button" onClick={() => navigate(`/app/projetos/${project.id}`)} className="w-full rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-black lg:w-auto">
                            Abrir
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              navigate(`/app/projetos/${project.id}`);
                              setModalMode('edit');
                            }}
                            className="w-full rounded-full border border-[var(--color-border)] bg-transparent px-5 py-2.5 text-[13px] font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)] lg:w-auto"
                          >
                            Editar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState
                title="Nenhum projeto encontrado"
                description="Crie o primeiro projeto audiovisual para começar a organizar briefing, prazo, responsável e entregas por cliente."
                action={
                  <button type="button" onClick={() => setModalMode('create')} className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black">
                    Criar projeto
                  </button>
                }
              />
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Pipeline aberto</h2>
              <Film className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
            <div className="mt-4 space-y-3">
              {visibleProjects.slice(0, 4).map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => navigate(`/app/projetos/${project.id}`)}
                  className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface-soft)] px-4 py-3 text-left transition hover:bg-white"
                >
                  <div>
                    <p className="font-medium text-[var(--color-ink)]">{project.name}</p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatDate(project.deliveryDate ?? project.startDate)}</p>
                  </div>
                  <Badge tone={getStatusTone(project.status)}>{PROJECT_STATUS_LABELS[project.status]}</Badge>
                </button>
              ))}
              {!visibleProjects.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum projeto visível no recorte atual.</p> : null}
            </div>
          </div>

          <div className="rounded-[32px] border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] p-6 shadow-[0_18px_44px_rgba(173,130,43,0.12)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-[var(--color-accent-strong)]">Ritmo de entrega</h2>
              <FolderKanban className="h-5 w-5 text-[var(--color-accent-icon)]" />
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--color-accent-ink)]">
              {upcomingDeliveries
                ? `${upcomingDeliveries} projeto(s) entram em janela de entrega nos próximos 14 dias.`
                : 'Nenhum projeto entra em janela crítica de entrega neste momento.'}
            </p>
          </div>

          {selectedProject ? (
            <div className="space-y-5">
              <Card className="bg-[var(--color-ink)] text-white">
                <div className="flex flex-col gap-4">
                  <Badge tone={getStatusTone(selectedProject.status)}>{PROJECT_STATUS_LABELS[selectedProject.status]}</Badge>
                  <div>
                    <h2 className="text-3xl font-medium">{selectedProject.name}</h2>
                    <p className="mt-2 text-sm text-white/70">
                      {clientRecord[selectedProject.clientId]?.name ?? 'Cliente removido'} • {selectedProject.type}
                    </p>
                  </div>
                  <p className="text-sm leading-6 text-white/72">{selectedProject.description || 'Sem descrição interna.'}</p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-[22px] bg-white/6 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Objetivo</p>
                      <p className="mt-2 text-sm leading-6 text-white/75">{selectedProject.objective || 'Não definido'}</p>
                    </div>
                    <div className="rounded-[22px] bg-white/6 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Prazos</p>
                      <p className="mt-2 text-sm text-white/75">Início: {formatDateTime(selectedProject.startDate)}</p>
                      <p className="mt-1 text-sm text-white/75">Entrega: {formatDateTime(selectedProject.deliveryDate ?? selectedProject.endDate)}</p>
                      <p className="mt-1 text-sm text-white/75">Responsável: {userRecord[selectedProject.assigneeId ?? '']?.name ?? 'Sem responsável'}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button type="button" onClick={() => setModalMode('edit')} className="rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90">
                      Editar projeto
                    </button>
                    {selectedProject.status !== 'archived' ? (
                      <button type="button" onClick={() => handleArchive(selectedProject.id)} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10">
                        <Archive className="h-4 w-4" />
                        Arquivar
                      </button>
                    ) : null}
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="text-xl font-medium text-[var(--color-ink)]">Resumo do projeto</h3>
                <div className="mt-5 grid gap-3 md:grid-cols-5">
                  <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Etapas</p>
                    <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{selectedProjectStages.length}</p>
                  </div>
                  <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Entregáveis</p>
                    <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{selectedProjectDeliverables.length}</p>
                  </div>
                  <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Arquivos</p>
                    <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{selectedProjectResources.length}</p>
                  </div>
                  <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Tarefas</p>
                    <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{selectedProjectTasks.length}</p>
                  </div>
                  <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Aprovados</p>
                    <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{selectedProjectDeliverables.filter((item) => item.status === 'approved').length}</p>
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="text-xl font-medium text-[var(--color-ink)]">Etapas do projeto</h3>
                <div className="mt-4 space-y-3">
                  {selectedProjectStages.length ? (
                    selectedProjectStages.map((stage) => (
                      <div key={stage.id} className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-[var(--color-ink)]">{stage.name}</p>
                            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                              {stage.stageType} • {userRecord[stage.assigneeId ?? '']?.name ?? 'Sem responsável'}
                            </p>
                          </div>
                          <Badge tone={stage.status === 'completed' ? 'green' : stage.status === 'in_progress' ? 'blue' : stage.status === 'late' ? 'red' : 'amber'}>
                            {stage.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[var(--color-text-muted)]">Etapas ainda não cadastradas. A próxima fase do módulo vai abrir o CRUD completo desta trilha.</p>
                  )}
                </div>
              </Card>

              <Card>
                <h3 className="text-xl font-medium text-[var(--color-ink)]">Entregáveis</h3>
                <div className="mt-4 space-y-3">
                  {selectedProjectDeliverables.length ? (
                    selectedProjectDeliverables.map((deliverable) => (
                      <div key={deliverable.id} className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-[var(--color-ink)]">{deliverable.name}</p>
                            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                              {deliverable.format} • v{deliverable.version}
                            </p>
                          </div>
                          <Badge tone={deliverable.status === 'approved' || deliverable.status === 'delivered' ? 'green' : deliverable.status === 'in_review' ? 'blue' : deliverable.status === 'rejected' ? 'red' : 'amber'}>
                            {deliverable.status}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[var(--color-text-muted)]">Nenhum entregável registrado para este projeto ainda.</p>
                  )}
                </div>
              </Card>

              <Card>
                <h3 className="text-xl font-medium text-[var(--color-ink)]">Arquivos vinculados</h3>
                <div className="mt-4 space-y-3">
                  {selectedProjectResources.length ? selectedProjectResources.map(renderResourceCard) : <p className="text-sm text-[var(--color-text-muted)]">Nenhum arquivo ou link vinculado diretamente a este projeto.</p>}
                </div>
              </Card>

              <Card>
                <h3 className="text-xl font-medium text-[var(--color-ink)]">Histórico</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{selectedProject.notes || 'Sem observações internas.'}</p>
                <div className="mt-4 space-y-3">
                  {selectedProjectActivities.length ? (
                    selectedProjectActivities.map((activity) => (
                      <div key={activity.id} className="rounded-[22px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-semibold text-[var(--color-ink)]">{activity.title}</p>
                            <p className="mt-1 text-sm text-[var(--color-text-muted)]">{activity.description}</p>
                          </div>
                          <span className="text-xs text-[var(--color-text-muted)]">{formatDateTime(activity.createdAt)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-[var(--color-text-muted)]">Sem histórico registrado para este projeto.</p>
                  )}
                </div>
              </Card>
            </div>
          ) : (
            <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Clientes com mais projetos</h2>
              <div className="mt-4 space-y-3">
                {Object.entries(
                  state.projects.reduce<Record<string, number>>((accumulator, project) => {
                    if (project.status === 'archived') return accumulator;
                    accumulator[project.clientId] = (accumulator[project.clientId] ?? 0) + 1;
                    return accumulator;
                  }, {}),
                )
                  .sort((left, right) => Number(right[1]) - Number(left[1]))
                  .slice(0, 4)
                  .map(([clientId, total]) => (
                    <div key={clientId} className="flex items-center justify-between rounded-[22px] bg-[var(--color-surface-soft)] px-4 py-3 text-sm">
                      <span className="font-medium text-[var(--color-ink)]">{clientRecord[clientId]?.name ?? 'Cliente removido'}</span>
                      <span className="text-[var(--color-text-muted)]">{total}</span>
                    </div>
                  ))}
                {!state.projects.length ? <p className="text-sm text-[var(--color-text-muted)]">Crie o primeiro projeto para começar a preencher este ranking.</p> : null}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalMode !== null}
        title={modalMode === 'create' ? 'Novo projeto' : `Editar ${selectedProject?.name ?? 'projeto'}`}
        description="Cadastre briefing, cliente, janela de produção e entrega para transformar o modo filmmaker em um fluxo operacional de verdade."
        onClose={() => setModalMode(null)}
      >
        <ProjectForm
          initialValues={modalMode === 'edit' ? selectedProject : undefined}
          clients={state.clients.filter((client) => client.status !== 'archived')}
          users={state.users}
          onCancel={() => setModalMode(null)}
          onSubmit={async (values) => {
            if (modalMode === 'edit' && selectedProject) {
              updateProject(selectedProject.id, values);
            } else {
              const nextId = addProject(values);
              navigate(`/app/projetos/${nextId}`);
            }
            setModalMode(null);
          }}
        />
      </Modal>
    </div>
  );
}
