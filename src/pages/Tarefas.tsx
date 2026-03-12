import React, { useMemo, useState } from 'react';
import { KanbanSquare, ListTodo, Plus, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Task } from '../types';
import { TaskForm } from '../components/forms/TaskForm';
import { OperationalHero } from '../components/layout/OperationalHero';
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
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);

  const selectedTaskId = searchParams.get('taskId') ?? '';
  const selectedTask = state.tasks.find((task) => task.id === selectedTaskId);
  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);
  const contentRecord = useMemo(() => buildRecord(state.contents), [state.contents]);
  const campaignRecord = useMemo(() => buildRecord(state.campaigns), [state.campaigns]);

  const filteredTasks = useMemo(() => {
    const filtered = state.tasks.filter((task) => {
      const matchesQuery =
        !query.trim() ||
        `${task.title} ${task.description} ${task.notes}`.toLowerCase().includes(query.toLowerCase());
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
  }, [assigneeFilter, clientFilter, priorityFilter, query, sortBy, state.tasks, statusFilter]);

  const pending = state.tasks.filter((task) => task.status === 'pending').length;
  const inProgress = state.tasks.filter((task) => task.status === 'in_progress').length;
  const late = state.tasks.filter((task) => task.status === 'late').length;

  const kanbanColumns: Task['status'][] = ['pending', 'in_progress', 'completed', 'late', 'canceled'];

  return (
    <div className="space-y-8">
      <OperationalHero
        eyebrow="Execucao interna"
        title="Tarefas e demandas"
        description="Acompanhe gargalos, ownership e prioridades do time em uma visao de fila. Use lista para triagem e kanban para operacao diaria."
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
            description: 'Demandas aguardando inicio, triagem ou definicao.',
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
            description: 'Prazos estourados que pedem acao imediata.',
            tone: 'alert',
          },
        ]}
        aside={
          <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Fila de atencao</h2>
              <ListTodo className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
            <div className="mt-4 space-y-3">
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
                    className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface)] px-4 py-3 text-left transition hover:bg-[var(--color-surface)]"
                  >
                    <div>
                      <p className="font-medium text-[var(--color-ink)]">{task.title}</p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatDateTime(task.deadline)}</p>
                    </div>
                    <Badge tone={getStatusTone(task.status)}>{TASK_STATUS_LABELS[task.status]}</Badge>
                  </button>
                ))}
            </div>
          </div>
        }
        sectionClassName="xl:grid-cols-[minmax(0,1.12fr)_340px]"
      />

      <div className={selectedTask ? 'grid gap-5 xl:grid-cols-[1.12fr_0.88fr]' : 'space-y-5'}>
        <div className="space-y-5">
          <Card>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_repeat(5,160px)]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por titulo, descricao ou observacoes"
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
                <option value="all">Todos os responsaveis</option>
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
                <option value="created">Ordenar por criacao</option>
              </select>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-[var(--color-text-muted)]">{filteredTasks.length} tarefas encontradas</p>
              <div className="flex items-center rounded-full border border-[var(--color-border)] bg-white/80 p-1">
                <button type="button" onClick={() => setViewMode('list')} className={`rounded-full px-4 py-2 text-sm transition ${viewMode === 'list' ? 'bg-[var(--color-ink)] text-white' : 'text-[var(--color-text-muted)]'}`}>
                  Lista
                </button>
                <button type="button" onClick={() => setViewMode('kanban')} className={`rounded-full px-4 py-2 text-sm transition ${viewMode === 'kanban' ? 'bg-[var(--color-ink)] text-white' : 'text-[var(--color-text-muted)]'}`}>
                  Kanban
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
                        <p className="mt-2 text-sm text-[var(--color-text-muted)]">{task.description || 'Sem descricao detalhada.'}</p>
                      </div>
                      <div className="min-w-[220px] rounded-[22px] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-muted)]">
                        <p>Cliente: {clientRecord[task.clientId ?? '']?.name ?? 'Nao vinculado'}</p>
                        <p className="mt-1">Prazo: {formatDateTime(task.deadline)}</p>
                        <p className="mt-1">Responsavel: {userRecord[task.assigneeId ?? '']?.name ?? 'Sem responsavel'}</p>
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
              <div className="grid gap-4 xl:grid-cols-5">
                {kanbanColumns.map((column) => (
                  <Card key={column} className="flex min-h-[420px] flex-col">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{TASK_STATUS_LABELS[column]}</h3>
                      <Badge tone={getStatusTone(column)}>{filteredTasks.filter((task) => task.status === column).length}</Badge>
                    </div>
                    <div className="space-y-3">
                      {filteredTasks.filter((task) => task.status === column).map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => setSearchParams({ taskId: task.id })}
                          className="w-full rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
                        >
                          <p className="font-semibold text-[var(--color-ink)]">{task.title}</p>
                          <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{PRIORITY_LABELS[task.priority]}</p>
                          <p className="mt-3 text-sm text-[var(--color-text-muted)]">{formatDateTime(task.deadline)}</p>
                        </button>
                      ))}
                    </div>
                  </Card>
                ))}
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
          <div className="space-y-5">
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
                  <p className="mt-2 text-sm text-white/70">{selectedTask.description || 'Sem descricao detalhada.'}</p>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-[22px] bg-white/6 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Prazo</p>
                    <p className="mt-2 text-lg font-medium">{formatDateTime(selectedTask.deadline)}</p>
                    <p className="mt-1 text-sm text-white/65">Criada em {formatDateTime(selectedTask.createdAt)}</p>
                  </div>
                  <div className="rounded-[22px] bg-white/6 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Vinculos</p>
                    <p className="mt-2 text-sm text-white/70">Cliente: {clientRecord[selectedTask.clientId ?? '']?.name ?? 'Nao vinculado'}</p>
                    <p className="mt-1 text-sm text-white/70">Conteudo: {contentRecord[selectedTask.contentId ?? '']?.title ?? 'Nao vinculado'}</p>
                    <p className="mt-1 text-sm text-white/70">Campanha: {campaignRecord[selectedTask.campaignId ?? '']?.name ?? 'Nao vinculada'}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={() => setModalMode('edit')} className="rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90">
                    Editar tarefa
                  </button>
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
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Observacoes internas</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">{selectedTask.notes || 'Sem observacoes registradas.'}</p>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Contexto relacionado</h3>
              <div className="mt-4 space-y-3">
                {selectedTask.clientId ? (
                  <button type="button" onClick={() => navigate(`/clientes/${selectedTask.clientId}`)} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{clientRecord[selectedTask.clientId]?.name}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir cliente</span>
                  </button>
                ) : null}
                {selectedTask.contentId ? (
                  <button type="button" onClick={() => navigate(`/conteudos/${selectedTask.contentId}`)} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{contentRecord[selectedTask.contentId]?.title}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir conteudo</span>
                  </button>
                ) : null}
                {selectedTask.campaignId ? (
                  <button type="button" onClick={() => navigate(`/campanhas/${selectedTask.campaignId}`)} className="flex w-full items-center justify-between rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white">
                    <span className="font-semibold text-[var(--color-ink)]">{campaignRecord[selectedTask.campaignId]?.name}</span>
                    <span className="text-sm text-[var(--color-text-muted)]">Abrir campanha</span>
                  </button>
                ) : null}
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      <Modal
        open={modalMode !== null}
        title={modalMode === 'create' ? 'Nova tarefa' : `Editar ${selectedTask?.title ?? 'tarefa'}`}
        description="Organize demandas internas com prioridade, prazo, responsavel e vinculos com clientes, campanhas e conteudos."
        onClose={() => setModalMode(null)}
      >
        <TaskForm
          initialValues={modalMode === 'edit' ? selectedTask : undefined}
          users={state.users}
          clients={state.clients.filter((client) => client.status !== 'archived')}
          campaigns={state.campaigns.filter((campaign) => campaign.status !== 'archived')}
          contents={state.contents.filter((content) => content.status !== 'archived')}
          onCancel={() => setModalMode(null)}
          onSubmit={async (values) => {
            if (modalMode === 'edit' && selectedTask) {
              updateTask(selectedTask.id, values);
            } else {
              const nextId = addTask(values);
              setSearchParams({ taskId: nextId });
            }
            setModalMode(null);
          }}
        />
      </Modal>
    </div>
  );
}


