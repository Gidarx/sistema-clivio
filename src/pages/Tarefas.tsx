import React, { useMemo, useState } from 'react';
import { KanbanSquare, Plus, Search, Clock } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Task } from '../types';
import { TaskForm } from '../components/forms/TaskForm';
import { OperationalHero } from '../components/layout/OperationalHero';
import { TaskDetailsModalContent, TaskDetailsRelatedLink } from '../components/tasks/TaskDetailsModalContent';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useAppContext } from '../context/AppContext';
import { formatDateTime, PRIORITY_LABELS, TASK_STATUS_LABELS } from '../utils/format';
import { buildRecord, sortByDateAsc } from '../utils/workspace';

function getStatusTone(status: Task['status']): 'slate' | 'amber' | 'green' | 'red' {
  if (status === 'late') return 'red';
  if (status === 'completed') return 'green';
  if (status === 'in_progress') return 'amber';
  return 'slate';
}

export default function Tarefas() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, addTask, updateTask } = useAppContext();

  const [query, setQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | Task['status']>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Task['priority']>('all');
  const [sortBy, setSortBy] = useState<'deadline' | 'priority' | 'created'>('deadline');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('kanban');
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState('');
  const [dragOverColumn, setDragOverColumn] = useState<Task['status'] | null>(null);

  const selectedTaskId = searchParams.get('taskId') ?? '';
  const selectedTask = state.tasks.find((task) => task.id === selectedTaskId);
  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);
  const contentRecord = useMemo(() => buildRecord(state.contents), [state.contents]);
  const campaignRecord = useMemo(() => buildRecord(state.campaigns), [state.campaigns]);
  const projectRecord = useMemo(() => buildRecord(state.projects), [state.projects]);
  const projectStageRecord = useMemo(() => buildRecord(state.projectStages), [state.projectStages]);
  const projectDeliverableRecord = useMemo(() => buildRecord(state.projectDeliverables), [state.projectDeliverables]);
  const selectedTaskRelatedLinks: TaskDetailsRelatedLink[] = [];

  if (selectedTask?.clientId && clientRecord[selectedTask.clientId]?.name) {
    selectedTaskRelatedLinks.push({
      id: `client-${selectedTask.clientId}`,
      label: 'Cliente',
      value: clientRecord[selectedTask.clientId].name,
      actionLabel: 'Abrir cliente',
      onOpen: () => navigate(`/app/clientes/${selectedTask.clientId}`),
    });
  }

  if (selectedTask?.contentId && contentRecord[selectedTask.contentId]?.title) {
    selectedTaskRelatedLinks.push({
      id: `content-${selectedTask.contentId}`,
      label: 'Conteudo',
      value: contentRecord[selectedTask.contentId].title,
      actionLabel: 'Abrir conteudo',
      onOpen: () => navigate(`/app/conteudos/${selectedTask.contentId}`),
    });
  }

  if (selectedTask?.campaignId && campaignRecord[selectedTask.campaignId]?.name) {
    selectedTaskRelatedLinks.push({
      id: `campaign-${selectedTask.campaignId}`,
      label: 'Campanha',
      value: campaignRecord[selectedTask.campaignId].name,
      actionLabel: 'Abrir campanha',
      onOpen: () => navigate(`/app/campanhas/${selectedTask.campaignId}`),
    });
  }

  if (selectedTask?.projectId && projectRecord[selectedTask.projectId]?.name) {
    selectedTaskRelatedLinks.push({
      id: `project-${selectedTask.projectId}`,
      label: 'Projeto',
      value: projectRecord[selectedTask.projectId].name,
      actionLabel: 'Abrir projeto',
      onOpen: () => navigate(`/app/projetos/${selectedTask.projectId}`),
    });
  }

  if (selectedTask?.projectStageId && projectStageRecord[selectedTask.projectStageId]?.name) {
    selectedTaskRelatedLinks.push({
      id: `project-stage-${selectedTask.projectStageId}`,
      label: 'Etapa',
      value: projectStageRecord[selectedTask.projectStageId].name,
      actionLabel: 'Abrir producao',
      onOpen: () => navigate('/app/producao'),
    });
  }

  if (selectedTask?.projectDeliverableId && projectDeliverableRecord[selectedTask.projectDeliverableId]?.name) {
    selectedTaskRelatedLinks.push({
      id: `project-deliverable-${selectedTask.projectDeliverableId}`,
      label: 'Entregavel',
      value: projectDeliverableRecord[selectedTask.projectDeliverableId].name,
      actionLabel: 'Abrir producao',
      onOpen: () => navigate('/app/producao'),
    });
  }

  const filteredTasks = useMemo(() => {
    const filtered = state.tasks.filter((task) => {
      const matchesQuery =
        !query.trim() ||
        `${task.title} ${task.description} ${task.notes} ${projectRecord[task.projectId ?? '']?.name ?? ''} ${projectStageRecord[task.projectStageId ?? '']?.name ?? ''} ${projectDeliverableRecord[task.projectDeliverableId ?? '']?.name ?? ''}`
          .toLowerCase()
          .includes(query.toLowerCase());
      const matchesClient = clientFilter === 'all' || task.clientId === clientFilter;
      const matchesAssignee = assigneeFilter === 'all' || task.assigneeId === assigneeFilter;
      const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
      return matchesQuery && matchesClient && matchesAssignee && matchesStatus && matchesPriority;
    });

    if (sortBy === 'priority') {
      const order = { urgent: 0, high: 1, medium: 2, low: 3 } as const;
      return [...filtered].sort((left, right) => order[left.priority] - order[right.priority]);
    }
    if (sortBy === 'created') {
      return [...filtered].sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
    }
    return sortByDateAsc<Task>(filtered, (task) => task.deadline);
  }, [
    assigneeFilter,
    clientFilter,
    priorityFilter,
    projectDeliverableRecord,
    projectRecord,
    projectStageRecord,
    query,
    sortBy,
    state.tasks,
    statusFilter,
  ]);

  const pending = state.tasks.filter((task) => task.status === 'pending').length;
  const inProgress = state.tasks.filter((task) => task.status === 'in_progress').length;
  const late = state.tasks.filter((task) => task.status === 'late').length;

  const kanbanColumns: Task['status'][] = ['pending', 'in_progress', 'completed', 'late', 'canceled'];

  const moveTaskToStatus = (taskId: string, nextStatus: Task['status']) => {
    const task = state.tasks.find((item) => item.id === taskId);
    if (!task || task.status === nextStatus) return;
    updateTask(taskId, {
      ...task,
      status: nextStatus,
    });
  };

  const handleTaskDragStart = (event: React.DragEvent<HTMLButtonElement>, taskId: string) => {
    setDraggingTaskId(taskId);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/task-id', taskId);
    event.dataTransfer.setData('text/plain', taskId);
  };

  const handleTaskDragEnd = () => {
    setDraggingTaskId('');
    setDragOverColumn(null);
  };

  const handleColumnDragOver = (event: React.DragEvent<HTMLDivElement>, column: Task['status']) => {
    if (!draggingTaskId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== column) {
      setDragOverColumn(column);
    }
  };

  const handleColumnDrop = (event: React.DragEvent<HTMLDivElement>, column: Task['status']) => {
    event.preventDefault();
    const taskId = event.dataTransfer.getData('text/task-id') || draggingTaskId;
    if (taskId) {
      moveTaskToStatus(taskId, column);
    }
    setDraggingTaskId('');
    setDragOverColumn(null);
  };

  const closeTaskDetailsModal = () => {
    setSearchParams({});
  };

  return (
    <div className="space-y-8">
      <OperationalHero
        eyebrow="Execução interna"
        title="Tarefas e demandas"
        description="Acompanhe gargalos, ownership e prioridades do time com o kanban como leitura principal. A lista continua como apoio para triagem e revisão detalhada."
        action={
          <button
            type="button"
            onClick={() => setModalMode('create')}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
          >
            <Plus className="h-4 w-4" />
            Nova tarefa
          </button>
        }
        metrics={[
          {
            label: 'Pendentes',
            value: pending,
            description: 'Demandas aguardando início, triagem ou definição.',
          },
          {
            label: 'Em andamento',
            value: inProgress,
            description: 'Itens atualmente puxados pelo time operacional.',
            tone: 'accent',
          },
          {
            label: 'Atrasadas',
            value: late,
            description: 'Prazos estourados que pedem ação imediata.',
            tone: 'alert',
          },
        ]}
        aside={
          <div className="flex h-full w-full flex-col rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)] xl:absolute xl:inset-0">
            <div className="flex items-center justify-between gap-3 border-b border-dashed border-[var(--color-border)] pb-4">
              <div>
                 <h2 className="text-lg font-medium text-[var(--color-ink)]">Pulso do kanban</h2>
                 <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">Prioridades e prazos curtos</p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--color-border-soft)] bg-white shadow-sm">
                 <KanbanSquare className="h-5 w-5 text-[var(--color-text-muted)]" />
              </div>
            </div>
            <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {sortByDateAsc<Task>(
                state.tasks.filter((task) => task.status !== 'completed' && task.status !== 'canceled'),
                (task) => task.deadline,
              )
                .slice(0, 4)
                .map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => setSearchParams({ taskId: task.id })}
                    className="group flex w-full flex-col gap-2 rounded-[20px] border border-[var(--color-border-soft)] bg-white p-3.5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-[var(--color-ink)] hover:shadow-md"
                  >
                    <div className="flex w-full items-start justify-between gap-3">
                       <p className="font-semibold text-[13px] leading-snug text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent-ink)]">{task.title}</p>
                       <div className="mt-0.5 shrink-0">
                          <Badge tone={getStatusTone(task.status)}>{TASK_STATUS_LABELS[task.status]}</Badge>
                       </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                       <Clock className={`h-3 w-3 ${task.status === 'late' || task.priority === 'urgent' ? 'text-red-500' : ''}`} />
                       <span className={task.status === 'late' || task.priority === 'urgent' ? 'font-semibold text-red-500' : ''}>
                          {new Date(task.deadline).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')}, {new Date(task.deadline).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                       </span>
                    </div>
                  </button>
                ))}
            </div>
          </div>
        }
        asideClassName="relative self-stretch"
        sectionClassName="xl:grid-cols-[minmax(0,1.12fr)_340px]"
      />

      <div className="space-y-5">
        <div className="space-y-5">
          <Card>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_repeat(5,160px)]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por título, descrição ou observações"
                  className="w-full rounded-full border border-[var(--color-border)] bg-white/80 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-ink)]"
                />
              </label>
              <select value={clientFilter} onChange={(event) => setClientFilter(event.target.value)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="all">Todos os clientes</option>
                {state.clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
              <select value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="all">Todos os responsáveis</option>
                {state.users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="all">Todos os status</option>
                {Object.entries(TASK_STATUS_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
              <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as typeof priorityFilter)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="all">Todas as prioridades</option>
                {Object.entries(PRIORITY_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="deadline">Ordenar por prazo</option>
                <option value="priority">Ordenar por prioridade</option>
                <option value="created">Ordenar por criação</option>
              </select>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-[var(--color-text-muted)]">{filteredTasks.length} tarefas encontradas</p>
              <div className="flex items-center rounded-full border border-[var(--color-border)] bg-white/80 p-1">
                <button type="button" onClick={() => setViewMode('kanban')} className={`rounded-full px-4 py-2 text-sm transition ${viewMode === 'kanban' ? 'bg-[var(--color-ink)] text-white' : 'text-[var(--color-text-muted)]'}`}>
                  Kanban
                </button>
                <button type="button" onClick={() => setViewMode('list')} className={`rounded-full px-4 py-2 text-sm transition ${viewMode === 'list' ? 'bg-[var(--color-ink)] text-white' : 'text-[var(--color-text-muted)]'}`}>
                  Lista
                </button>
              </div>
            </div>
          </Card>

          {filteredTasks.length ? (
            viewMode === 'list' ? (
              <div className="space-y-3">
                {filteredTasks.map((task) => (
                  <Card key={task.id} className="flex flex-col gap-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={getStatusTone(task.status)}>{TASK_STATUS_LABELS[task.status]}</Badge>
                          <Badge tone={task.priority === 'urgent' ? 'red' : task.priority === 'high' ? 'amber' : 'slate'}>
                            {PRIORITY_LABELS[task.priority]}
                          </Badge>
                        </div>
                        <h3 className="mt-3 text-xl font-medium text-[var(--color-ink)]">{task.title}</h3>
                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">{task.description || 'Sem descrição detalhada.'}</p>
                      </div>
                      <div className="min-w-[220px] rounded-[22px] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-muted)]">
                        <p>Projeto: {projectRecord[task.projectId ?? '']?.name ?? 'Nao vinculado'}</p>
                        <p>Cliente: {clientRecord[task.clientId ?? '']?.name ?? 'Não vinculado'}</p>
                        <p className="mt-1">Prazo: {formatDateTime(task.deadline)}</p>
                        <p className="mt-1">Responsável: {userRecord[task.assigneeId ?? '']?.name ?? 'Sem responsável'}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button type="button" onClick={() => setSearchParams({ taskId: task.id })} className="rounded-full bg-[var(--color-ink)] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black">
                        Abrir detalhes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchParams({ taskId: task.id });
                          setModalMode('edit');
                        }}
                        className="rounded-full border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-white"
                      >
                        Editar
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-text-muted)]">
                  <span>Selecione e arraste os cards entre colunas para atualizar o status rapidamente.</span>
                  {draggingTaskId ? <Badge tone="amber">Movendo tarefa</Badge> : <Badge tone="slate">Arrastar e soltar ativo</Badge>}
                </div>

                <div className="grid gap-4 items-start xl:grid-cols-5">
                {kanbanColumns.map((column) => {
                  const columnTasks = filteredTasks.filter((task) => task.status === column);
                  return (
                    <div
                      key={column}
                      onDragOver={(event) => handleColumnDragOver(event, column)}
                      onDrop={(event) => handleColumnDrop(event, column)}
                      className={`flex flex-col rounded-[28px] border p-4 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)] transition ${
                        dragOverColumn === column
                          ? 'border-[var(--color-ink)] bg-white'
                          : 'border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50'
                      }`}
                    >
                      <div className="mb-5 flex items-center justify-between px-1">
                        <div className="flex items-center gap-2.5">
                          <div className={`h-2.5 w-2.5 rounded-full ${column === 'completed' ? 'bg-green-500' : column === 'late' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : column === 'in_progress' ? 'bg-amber-400' : column === 'canceled' ? 'bg-gray-400' : 'bg-blue-400'}`} />
                          <h3 className="text-sm font-semibold text-[var(--color-ink)]">{TASK_STATUS_LABELS[column]}</h3>
                        </div>
                        <div className="flex h-6 min-w-[24px] items-center justify-center rounded-full bg-white px-2 text-[11px] font-bold text-[var(--color-ink)] shadow-sm">
                          {columnTasks.length}
                        </div>
                      </div>
                      <div className="space-y-3">
                        {columnTasks.map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => setSearchParams({ taskId: task.id })}
                            draggable
                            onDragStart={(event) => handleTaskDragStart(event, task.id)}
                            onDragEnd={handleTaskDragEnd}
                            className={`group flex w-full flex-col rounded-[20px] border border-[var(--color-border)] bg-white p-4 text-left transition-all hover:-translate-y-1 hover:border-[var(--color-ink)] hover:shadow-lg focus:outline-none ${
                              draggingTaskId === task.id ? 'cursor-grabbing opacity-50 shadow-lg' : 'cursor-grab'
                            }`}
                          >
                            <p className="text-[14px] font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent-ink)] leading-snug">{task.title}</p>
                            
                            <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--color-border-soft)] pt-3">
                              <Badge tone={task.priority === 'urgent' ? 'red' : task.priority === 'high' ? 'amber' : 'slate'}>
                                {PRIORITY_LABELS[task.priority]}
                              </Badge>
                              <div className={`flex items-center gap-1.5 text-[11px] font-medium ${task.status === 'late' || task.priority === 'urgent' ? 'text-red-500' : 'text-[var(--color-text-muted)]'}`}>
                                <Clock className="h-3.5 w-3.5" />
                                <span>
                                  {new Date(task.deadline).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '')}, {new Date(task.deadline).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            </div>
                          </button>
                        ))}
                        {!columnTasks.length && (
                          <div className="flex h-20 items-center justify-center rounded-[20px] border border-dashed border-[var(--color-border-soft)] text-[13px] font-medium text-[var(--color-text-muted)]">
                            Vazio
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                </div>
              </div>
            )
          ) : (
            <EmptyState
              title="Nenhuma tarefa encontrada"
              description="Use os filtros para refinar a busca ou cadastre uma nova demanda."
              action={
                <button type="button" onClick={() => setModalMode('create')} className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black">
                  Criar tarefa
                </button>
              }
            />
          )}
        </div>

        {selectedTask ? (
          <div className="hidden space-y-5">
            <Card className="bg-[var(--color-ink)] text-white">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={getStatusTone(selectedTask.status)}>{TASK_STATUS_LABELS[selectedTask.status]}</Badge>
                  <Badge tone={selectedTask.priority === 'urgent' ? 'red' : selectedTask.priority === 'high' ? 'amber' : 'slate'}>
                    {PRIORITY_LABELS[selectedTask.priority]}
                  </Badge>
                </div>
                <div>
                  <h2 className="text-3xl font-medium">{selectedTask.title}</h2>
                  <p className="mt-2 text-sm text-white/70">{selectedTask.description || 'Sem descrição detalhada.'}</p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-[22px] bg-white/6 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Prazo</p>
                    <p className="mt-2 text-lg font-medium">{formatDateTime(selectedTask.deadline)}</p>
                    <p className="mt-1 text-sm text-white/65">Criada em {formatDateTime(selectedTask.createdAt)}</p>
                  </div>
                  <div className="rounded-[22px] bg-white/6 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Vinculos</p>
                    <p className="mt-1 text-sm text-white/70">Projeto: {projectRecord[selectedTask.projectId ?? '']?.name ?? 'Nao vinculado'}</p>
                    <p className="mt-1 text-sm text-white/70">Etapa: {projectStageRecord[selectedTask.projectStageId ?? '']?.name ?? 'Nao vinculada'}</p>
                    <p className="mt-1 text-sm text-white/70">Entregavel: {projectDeliverableRecord[selectedTask.projectDeliverableId ?? '']?.name ?? 'Nao vinculado'}</p>
                    <p className="mt-2 text-sm text-white/70">Cliente: {clientRecord[selectedTask.clientId ?? '']?.name ?? 'Não vinculado'}</p>
                    <p className="mt-1 text-sm text-white/70">Conteúdo: {contentRecord[selectedTask.contentId ?? '']?.title ?? 'Não vinculado'}</p>
                    <p className="mt-1 text-sm text-white/70">Campanha: {campaignRecord[selectedTask.campaignId ?? '']?.name ?? 'Não vinculada'}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => setModalMode('edit')} className="rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90">
                    Editar tarefa
                  </button>
                  {selectedTask.status !== 'canceled' ? (
                    <button
                      type="button"
                      onClick={() =>
                        updateTask(selectedTask.id, {
                          ...selectedTask,
                          status: selectedTask.status === 'completed' ? 'pending' : 'completed',
                        })
                      }
                      className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                    >
                      {selectedTask.status === 'completed' ? 'Reabrir' : 'Concluir'}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() =>
                      updateTask(selectedTask.id, {
                        ...selectedTask,
                        status: selectedTask.status === 'canceled' ? 'pending' : 'canceled',
                      })
                    }
                    className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    {selectedTask.status === 'canceled' ? 'Reativar' : 'Cancelar'}
                  </button>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Observações internas</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">{selectedTask.notes || 'Sem observações registradas.'}</p>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Contexto relacionado</h3>
              <div className="mt-4 space-y-3">
                {selectedTask.clientId ? (
                  <button type="button" onClick={() => navigate(`/app/clientes/${selectedTask.clientId}`)} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{clientRecord[selectedTask.clientId]?.name}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir cliente</span>
                  </button>
                ) : null}
                {selectedTask.contentId ? (
                  <button type="button" onClick={() => navigate(`/app/conteudos/${selectedTask.contentId}`)} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{contentRecord[selectedTask.contentId]?.title}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir conteúdo</span>
                  </button>
                ) : null}
                {selectedTask.campaignId ? (
                  <button type="button" onClick={() => navigate(`/app/campanhas/${selectedTask.campaignId}`)} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{campaignRecord[selectedTask.campaignId]?.name}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir campanha</span>
                  </button>
                ) : null}
                {selectedTask.projectId ? (
                  <button type="button" onClick={() => navigate(`/app/projetos/${selectedTask.projectId}`)} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{projectRecord[selectedTask.projectId]?.name}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir projeto</span>
                  </button>
                ) : null}
                {selectedTask.projectStageId ? (
                  <button type="button" onClick={() => navigate('/app/producao')} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{projectStageRecord[selectedTask.projectStageId]?.name}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir producao</span>
                  </button>
                ) : null}
                {selectedTask.projectDeliverableId ? (
                  <button type="button" onClick={() => navigate('/app/producao')} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{projectDeliverableRecord[selectedTask.projectDeliverableId]?.name}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir producao</span>
                  </button>
                ) : null}
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      <Modal
        open={Boolean(selectedTask) && modalMode !== 'edit'}
        title={selectedTask?.title ?? 'Detalhes da tarefa'}
        description="Acompanhe prazo, ownership, vinculos e contexto operacional desta tarefa em um unico contexto."
        onClose={closeTaskDetailsModal}
        size="xl"
      >
        {selectedTask ? (
          <TaskDetailsModalContent
            task={selectedTask}
            assigneeName={userRecord[selectedTask.assigneeId ?? '']?.name}
            relatedLinks={selectedTaskRelatedLinks}
            onEdit={() => setModalMode('edit')}
            onToggleComplete={() =>
              updateTask(selectedTask.id, {
                ...selectedTask,
                status: selectedTask.status === 'completed' ? 'pending' : 'completed',
              })
            }
            onToggleCanceled={() =>
              updateTask(selectedTask.id, {
                ...selectedTask,
                status: selectedTask.status === 'canceled' ? 'pending' : 'canceled',
              })
            }
          />
        ) : null}
      </Modal>

      <Modal
        open={modalMode !== null}
        title={modalMode === 'create' ? 'Nova tarefa' : `Editar ${selectedTask?.title ?? 'tarefa'}`}
        description="Organize demandas internas com prioridade, prazo, responsável e vínculos com clientes, campanhas e conteúdos."
        onClose={() => setModalMode(null)}
      >
        <TaskForm
          initialValues={modalMode === 'edit' ? selectedTask : undefined}
          users={state.users}
          clients={state.clients.filter((client) => client.status !== 'archived')}
          campaigns={state.campaigns.filter((campaign) => campaign.status !== 'archived')}
          contents={state.contents.filter((content) => content.status !== 'archived')}
          projects={state.projects.filter((project) => project.status !== 'archived')}
          projectStages={state.projectStages.filter((stage) => !stage.archivedAt)}
          projectDeliverables={state.projectDeliverables.filter((deliverable) => !deliverable.archivedAt)}
          onCancel={() => setModalMode(null)}
          onSubmit={async (values) => {
            if (modalMode === 'edit' && selectedTask) {
              updateTask(selectedTask.id, values);
            } else {
              const nextId = addTask(values);
              navigate(`/app/tarefas?taskId=${nextId}`);
            }
            setModalMode(null);
          }}
        />
      </Modal>
    </div>
  );
}


