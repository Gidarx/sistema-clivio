import React, { useMemo, useState } from 'react';
import { CalendarDays, Clock3, Copy, Eye, LayoutGrid, List, PencilLine, Plus, Search, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Content, Task } from '../types';
import { ContentDetailsSidebar } from '../components/content/ContentDetailsSidebar';
import { ContentForm } from '../components/forms/ContentForm';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { DeleteConfirmationModal } from '../components/ui/DeleteConfirmationModal';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useAppContext } from '../context/AppContext';
import {
  CHANNEL_LABELS,
  CONTENT_STATUS_LABELS,
  PRIORITY_LABELS,
  formatDateTime,
  formatRelativeDeadline,
  isSameDay,
} from '../utils/format';
import {
  buildRecord,
  getActivitiesForEntity,
  getRelatedTasks,
  getResourcesForEntity,
  sortByDateAsc,
  sortByDateDesc,
} from '../utils/workspace';

const pipelineColumns: Content['status'][] = ['idea', 'planned', 'production', 'ready', 'late', 'published'];
const weekdayFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const dayMonthFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short' });
const spotlightFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });

function createDayKey(value: Date) {
  const year = value.getFullYear();
  const month = `${value.getMonth() + 1}`.padStart(2, '0');
  const day = `${value.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromDayKey(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatTimelineWeekday(value: Date) {
  return weekdayFormatter.format(value).replace('.', '');
}

function formatTimelineDate(value: Date) {
  return dayMonthFormatter.format(value);
}

function formatSpotlightHeading(value: Date) {
  return spotlightFormatter.format(value);
}

function getStatusTone(status: Content['status']): 'slate' | 'amber' | 'green' | 'red' {
  if (status === 'late') return 'red';
  if (status === 'ready' || status === 'published') return 'green';
  if (status === 'production') return 'amber';
  return 'slate';
}

function getPriorityTone(priority: Content['priority']): 'slate' | 'amber' | 'red' {
  if (priority === 'urgent') return 'red';
  if (priority === 'high') return 'amber';
  return 'slate';
}

function getReferenceDate(content: Content) {
  return new Date(content.publishDate ?? content.deadline);
}

function sortOperationally(items: Content[]) {
  const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 } as const;
  return [...items].sort((left, right) => {
    if (left.status === 'late' && right.status !== 'late') return -1;
    if (left.status !== 'late' && right.status === 'late') return 1;
    const priorityDelta = priorityOrder[left.priority] - priorityOrder[right.priority];
    if (priorityDelta !== 0) return priorityDelta;
    return getReferenceDate(left).getTime() - getReferenceDate(right).getTime();
  });
}

type ContentQueueRowProps = {
  content: Content;
  clientName?: string;
  assigneeName?: string;
  campaignName?: string;
  onOpen: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
};

function ContentQueueRow({ content, clientName, assigneeName, campaignName, onOpen, onEdit, onDuplicate, onArchive }: ContentQueueRowProps) {
  const shellClass =
    content.status === 'late'
      ? 'border-red-500/15 bg-red-500/5'
      : content.status === 'ready' || content.status === 'published'
        ? 'border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50'
        : 'border-[var(--color-border-soft)] bg-white';

  return (
    <article className={`group relative overflow-hidden rounded-[28px] border p-5 transition-all hover:-translate-y-1 hover:border-[var(--color-ink)] hover:shadow-lg ${shellClass}`}>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone={getStatusTone(content.status)}>{CONTENT_STATUS_LABELS[content.status]}</Badge>
            <Badge tone={getPriorityTone(content.priority)}>{PRIORITY_LABELS[content.priority]}</Badge>
            <Badge tone="slate">{CHANNEL_LABELS[content.channel]}</Badge>
          </div>
          <button type="button" onClick={onOpen} className="mt-3 block w-full text-left outline-none">
            <h3 className="truncate text-xl font-semibold tracking-tight text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent-ink)]">{content.title}</h3>
          </button>
          <p className="mt-1.5 text-[13px] font-medium text-[var(--color-ink)] opacity-70">{clientName ?? 'Cliente removido'}</p>
          <p className="mt-3.5 line-clamp-2 text-[13px] leading-relaxed text-[var(--color-text-muted)]">{content.briefing}</p>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-4 border-t border-dashed border-[var(--color-border)] pt-5 lg:w-[260px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <div className="grid grid-cols-2 gap-4">
             <div>
               <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-70">Janela</p>
               <p className="mt-1 text-[13px] font-semibold text-[var(--color-ink)]">
                 {formatDateTime(content.publishDate ?? content.deadline)}
               </p>
               <p className={`mt-0.5 text-[11px] font-medium ${content.status === 'late' ? 'text-red-500' : 'text-[var(--color-text-muted)]'}`}>
                 {formatRelativeDeadline(content.publishDate ?? content.deadline)}
               </p>
             </div>
             <div>
               <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-70">Ownership</p>
               <p className="mt-1 text-[13px] font-semibold text-[var(--color-ink)]">{assigneeName ?? 'Sem responsável'}</p>
               <p className="mt-0.5 line-clamp-1 text-[11px] font-medium text-[var(--color-text-muted)]">{campaignName ?? 'Sem campanha'}</p>
             </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--color-border-soft)] pt-4 border-dashed lg:flex-col lg:border-t-0 lg:pt-0">
          <button type="button" onClick={onOpen} className="flex h-10 w-full lg:w-36 items-center justify-center rounded-full bg-[var(--color-ink)] px-5 text-[13px] font-semibold text-white transition hover:bg-black">
            Abrir
          </button>
          <div className="flex w-full gap-2 lg:w-auto">
            <button
              type="button"
              onClick={onEdit}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-transparent text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
              title="Editar"
            >
              <PencilLine className="h-4 w-4" />
            </button>
            <button type="button" onClick={onDuplicate} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-transparent text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]" title="Duplicar">
              <Copy className="h-4 w-4" />
            </button>
            <button type="button" onClick={onArchive} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-transparent text-[var(--color-text-muted)] transition hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-500" title="Excluir">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Conteudos() {
  const { contentId } = useParams();
  const navigate = useNavigate();
  const { state, addContent, updateContent, archiveContent, duplicateContent } = useAppContext();
  const todayKey = createDayKey(new Date());

  const [query, setQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState<'all' | Content['channel']>('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | Content['status']>('all');
  const [deadlineFilter, setDeadlineFilter] = useState<'all' | 'today' | 'week' | 'late'>('all');
  const [viewMode, setViewMode] = useState<'agenda' | 'pipeline'>('pipeline');
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [pendingArchiveContentId, setPendingArchiveContentId] = useState('');
  const [timelineAnchor, setTimelineAnchor] = useState(todayKey);
  const [filtersExpanded, setFiltersExpanded] = useState(false);
  const [draggingContentId, setDraggingContentId] = useState('');
  const [dragOverStatus, setDragOverStatus] = useState<Content['status'] | null>(null);

  const selectedContent = state.contents.find((content) => content.id === contentId);
  const pendingArchiveContent = state.contents.find((content) => content.id === pendingArchiveContentId);
  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);
  const campaignRecord = useMemo(() => buildRecord(state.campaigns), [state.campaigns]);
  const timelineDays = useMemo(() => {
    const start = fromDayKey(todayKey);
    return Array.from({ length: 7 }, (_, index) => {
      const next = new Date(start);
      next.setDate(start.getDate() + index);
      return next;
    });
  }, [todayKey]);

  const filteredContents = useMemo(() => {
    const now = new Date();
    const weekLimit = new Date(now.getTime() + 7 * 86_400_000);
    return sortByDateAsc<Content>(
      state.contents.filter((content) => {
        const matchesQuery =
          !query.trim() ||
          `${content.title} ${content.briefing} ${content.caption}`.toLowerCase().includes(query.toLowerCase());
        const matchesClient = clientFilter === 'all' || content.clientId === clientFilter;
        const matchesChannel = channelFilter === 'all' || content.channel === channelFilter;
        const matchesAssignee = assigneeFilter === 'all' || content.assigneeId === assigneeFilter;
        const matchesStatus = statusFilter === 'all' || content.status === statusFilter;
        const referenceDate = getReferenceDate(content);
        const matchesDeadline =
          deadlineFilter === 'all' ||
          (deadlineFilter === 'today' && isSameDay(referenceDate, new Date())) ||
          (deadlineFilter === 'week' && referenceDate >= now && referenceDate <= weekLimit) ||
          (deadlineFilter === 'late' && referenceDate < now && !['published', 'archived'].includes(content.status));
        return matchesQuery && matchesClient && matchesChannel && matchesAssignee && matchesStatus && matchesDeadline;
      }),
      (content) => content.publishDate ?? content.deadline,
    );
  }, [assigneeFilter, channelFilter, clientFilter, deadlineFilter, query, state.contents, statusFilter]);

  const timelineMap = useMemo(
    () =>
      timelineDays.reduce<Record<string, Content[]>>((accumulator, day) => {
        const dayKey = createDayKey(day);
        accumulator[dayKey] = sortOperationally(filteredContents.filter((content) => isSameDay(getReferenceDate(content), day)));
        return accumulator;
      }, {}),
    [filteredContents, timelineDays],
  );

  const spotlightDate = fromDayKey(timelineAnchor);
  const spotlightContents = timelineMap[timelineAnchor] ?? [];

  const detailsTasks = selectedContent ? sortByDateAsc<Task>(getRelatedTasks(state.tasks, selectedContent.id, 'content'), (task) => task.deadline) : [];
  const detailsResources = selectedContent ? getResourcesForEntity(state.resources, 'content', selectedContent.id) : [];
  const contentActivities = selectedContent ? getActivitiesForEntity(state.activities, 'content', selectedContent.id) : [];

  const inProgress = state.contents.filter((content) => content.status === 'production').length;
  const late = state.contents.filter((content) => content.status === 'late').length;
  const ready = state.contents.filter((content) => content.status === 'ready').length;

  const now = new Date();
  const weekLimit = new Date(now.getTime() + 7 * 86_400_000);

  const focusNow = useMemo(
    () =>
      sortOperationally(
        filteredContents.filter((content) => {
          const referenceDate = getReferenceDate(content);
          return content.status === 'late' || isSameDay(referenceDate, now) || (content.priority === 'urgent' && content.status !== 'published');
        }),
      ).slice(0, 8),
    [filteredContents, now],
  );

  const focusIds = useMemo(() => new Set(focusNow.map((content) => content.id)), [focusNow]);

  const weekWindow = useMemo(
    () =>
      sortOperationally(
        filteredContents.filter((content) => {
          const referenceDate = getReferenceDate(content);
          return !focusIds.has(content.id) && content.status !== 'published' && referenceDate >= now && referenceDate <= weekLimit;
        }),
      ).slice(0, 10),
    [filteredContents, focusIds, now, weekLimit],
  );

  const backlog = useMemo(
    () =>
      sortOperationally(
        filteredContents.filter((content) => !focusIds.has(content.id) && ['idea', 'planned'].includes(content.status)),
      ).slice(0, 10),
    [filteredContents, focusIds],
  );

  const recentPublished = useMemo(
    () =>
      sortByDateDesc<Content>(
        filteredContents.filter((content) => content.status === 'published'),
        (content) => content.publishDate ?? content.deadline,
      ).slice(0, 6),
    [filteredContents],
  );

  const pipelineData = useMemo(
    () =>
      pipelineColumns.map((status) => ({
        status,
        items: sortOperationally(filteredContents.filter((content) => content.status === status)),
      })),
    [filteredContents],
  );

  const busiestPipelineStage = useMemo(
    () => pipelineData.slice().sort((left, right) => right.items.length - left.items.length)[0],
    [pipelineData],
  );

  const activeFilterCount = useMemo(
    () =>
      [
        Boolean(query.trim()),
        clientFilter !== 'all',
        channelFilter !== 'all',
        assigneeFilter !== 'all',
        statusFilter !== 'all',
        deadlineFilter !== 'all',
      ].filter(Boolean).length,
    [assigneeFilter, channelFilter, clientFilter, deadlineFilter, query, statusFilter],
  );

  const nextOperationalContent = useMemo(
    () => sortOperationally(filteredContents.filter((content) => !['published', 'archived'].includes(content.status)))[0],
    [filteredContents],
  );

  const agendaSections = [
    {
      id: 'focus',
      title: 'Foco imediato',
      description: 'Atrasados, para hoje ou com urgência alta.',
      items: focusNow,
      accent: 'bg-white',
      badge: 'red' as const,
    },
    {
      id: 'week',
      title: 'Janela da semana',
      description: 'Publicações e prazos nos próximos 7 dias.',
      items: weekWindow,
      accent: 'bg-white',
      badge: 'amber' as const,
    },
    {
      id: 'backlog',
      title: 'Backlog criativo',
      description: 'Ideias e planejados para lapidar.',
      items: backlog,
      accent: 'bg-white',
      badge: 'slate' as const,
    },
    {
      id: 'published',
      title: 'Publicados recentes',
      description: 'Histórico recente de itens concluídos.',
      items: recentPublished,
      accent: 'bg-white',
      badge: 'green' as const,
    },
  ];

  const setQuickFilter = (next: { status?: typeof statusFilter; deadline?: typeof deadlineFilter; anchor?: string }) => {
    setStatusFilter(next.status ?? 'all');
    setDeadlineFilter(next.deadline ?? 'all');
    if (next.anchor) {
      setTimelineAnchor(next.anchor);
    }
  };

  const moveContentToStatus = (contentId: string, nextStatus: Content['status']) => {
    const content = state.contents.find((item) => item.id === contentId);
    if (!content || content.status === nextStatus) return;
    updateContent(contentId, {
      ...content,
      status: nextStatus,
    });
  };

  const handleContentDragStart = (event: React.DragEvent<HTMLButtonElement>, nextContentId: string) => {
    setDraggingContentId(nextContentId);
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/content-id', nextContentId);
    event.dataTransfer.setData('text/plain', nextContentId);
  };

  const handleContentDragEnd = () => {
    setDraggingContentId('');
    setDragOverStatus(null);
  };

  const handlePipelineColumnDragOver = (event: React.DragEvent<HTMLElement>, nextStatus: Content['status']) => {
    if (!draggingContentId) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverStatus !== nextStatus) {
      setDragOverStatus(nextStatus);
    }
  };

  const handlePipelineColumnDrop = (event: React.DragEvent<HTMLElement>, nextStatus: Content['status']) => {
    event.preventDefault();
    const nextContentId = event.dataTransfer.getData('text/content-id') || draggingContentId;
    if (nextContentId) {
      moveContentToStatus(nextContentId, nextStatus);
    }
    setDraggingContentId('');
    setDragOverStatus(null);
  };

  const handleArchiveContent = (nextContentId: string) => {
    const content = state.contents.find((item) => item.id === nextContentId);
    if (!content) return;
    setPendingArchiveContentId(content.id);
  };

  const closeArchiveContentModal = () => {
    setPendingArchiveContentId('');
  };

  const confirmArchiveContent = () => {
    if (!pendingArchiveContent) return;
    archiveContent(pendingArchiveContent.id);
    if (contentId === pendingArchiveContent.id) {
      navigate('/app/conteudos');
    }
    closeArchiveContentModal();
  };

  return (
    <div className="space-y-8">
      <OperationalHero
        eyebrow="Mesa editorial"
        title="Conteúdos"
        description="Priorize a esteira por status e use a agenda semanal como apoio para refinar prazo, urgência e ownership sem perder a leitura operacional."
        action={
          <>
            <div className="flex items-center rounded-full border border-white/10 bg-white/8 p-1">
              <button
                type="button"
                onClick={() => setViewMode('pipeline')}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition ${viewMode === 'pipeline' ? 'bg-white text-[var(--color-ink)]' : 'text-white/70'}`}
              >
                <LayoutGrid className="h-4 w-4" />
                Pipeline
              </button>
              <button
                type="button"
                onClick={() => setViewMode('agenda')}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm transition ${viewMode === 'agenda' ? 'bg-white text-[var(--color-ink)]' : 'text-white/70'}`}
              >
                <List className="h-4 w-4" />
                Agenda
              </button>
            </div>
            <button
              type="button"
              onClick={() => setModalMode('create')}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
            >
              <Plus className="h-4 w-4" />
              Novo conteúdo
            </button>
          </>
        }
        metrics={[
          {
            label: 'Produção',
            value: inProgress,
            description: 'Itens em execução criativa, captura ou edição.',
          },
          {
            label: 'Prontos',
            value: ready,
            description: 'Pecas liberadas para publicar ou agendar.',
            tone: 'accent',
          },
          {
            label: 'Atrasados',
            value: late,
            description: 'Demandas fora da janela combinada com o cliente.',
            tone: 'alert',
          },
        ]}
        aside={
          <div className="rounded-[32px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[0_18px_44px_rgba(173,130,43,0.12)]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Recorte operacional</p>
                <h2 className="mt-2 text-2xl font-light text-[var(--color-text-muted)]">{filteredContents.length} conteúdos</h2>
              </div>
              <Clock3 className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
            <div className="mt-4 space-y-3 text-sm text-[var(--color-text-muted)]">
              <div className="rounded-[20px] bg-white/55 px-4 py-3">
                <p className="font-medium text-[var(--color-text-muted)]">Filtros ativos</p>
                <p className="mt-1">{activeFilterCount ? `${activeFilterCount} filtros aplicados` : 'Sem filtros extras ativos'}</p>
              </div>
              <div className="rounded-[20px] bg-white/55 px-4 py-3">
                <p className="font-medium text-[var(--color-text-muted)]">Etapa dominante</p>
                {busiestPipelineStage ? (
                  <>
                    <p className="mt-1">{CONTENT_STATUS_LABELS[busiestPipelineStage.status]}</p>
                    <p className="mt-1 text-xs">{busiestPipelineStage.items.length} itens concentrados nesta fase</p>
                  </>
                ) : (
                  <p className="mt-1">Nenhuma etapa carregada no recorte atual</p>
                )}
              </div>
              <div className="rounded-[20px] bg-white/55 px-4 py-3">
                <p className="font-medium text-[var(--color-text-muted)]">Proximo slot</p>
                {nextOperationalContent ? (
                  <>
                    <p className="mt-1">{nextOperationalContent.title}</p>
                    <p className="mt-1 text-xs">{formatDateTime(nextOperationalContent.publishDate ?? nextOperationalContent.deadline)}</p>
                  </>
                ) : (
                  <p className="mt-1">Nenhum slot operacional no recorte atual</p>
                )}
              </div>
            </div>
          </div>
        }
      />

      <Card className="p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Título, briefing, legenda ou observações"
                className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-ink)]"
              />
            </label>

            <button
              type="button"
              onClick={() => setFiltersExpanded((current) => !current)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-3 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface)]"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {filtersExpanded ? 'Ocultar filtros' : 'Mostrar filtros'}
              <span className="rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-xs text-[var(--color-text-muted)]">{activeFilterCount}</span>
            </button>
          </div>

          {filtersExpanded ? (
            <>
              <div className="grid gap-4 xl:grid-cols-5">
                <select value={clientFilter} onChange={(event) => setClientFilter(event.target.value)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                  <option value="all">Todos os clientes</option>
                  {state.clients.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>

                <select value={channelFilter} onChange={(event) => setChannelFilter(event.target.value as typeof channelFilter)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                  <option value="all">Todos os canais</option>
                  {Object.entries(CHANNEL_LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>

                <select value={assigneeFilter} onChange={(event) => setAssigneeFilter(event.target.value)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                  <option value="all">Todos os responsaveis</option>
                  {state.users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name}
                    </option>
                  ))}
                </select>

                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                  <option value="all">Todos os status</option>
                  {Object.entries(CONTENT_STATUS_LABELS).map(([id, label]) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>

                <select value={deadlineFilter} onChange={(event) => setDeadlineFilter(event.target.value as typeof deadlineFilter)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                  <option value="all">Qualquer prazo</option>
                  <option value="today">Hoje</option>
                  <option value="week">7 dias</option>
                  <option value="late">Atrasados</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setQuickFilter({ deadline: 'today', anchor: todayKey })} className="rounded-full bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface)]">
                  Pra hoje ({focusNow.filter((content) => isSameDay(getReferenceDate(content), now)).length})
                </button>
                <button type="button" onClick={() => setQuickFilter({ deadline: 'week' })} className="rounded-full bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface)]">
                  Janela da semana ({weekWindow.length})
                </button>
                <button type="button" onClick={() => setQuickFilter({ status: 'late', deadline: 'late' })} className="rounded-full bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface)]">
                  Somente atrasados ({late})
                </button>
                <button type="button" onClick={() => setQuickFilter({ status: 'ready' })} className="rounded-full bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text-muted)] transition hover:bg-[var(--color-border)]">
                  Prontos para publicar ({ready})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setClientFilter('all');
                    setChannelFilter('all');
                    setAssigneeFilter('all');
                    setStatusFilter('all');
                    setDeadlineFilter('all');
                    setTimelineAnchor(todayKey);
                  }}
                  className="rounded-full border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-white"
                >
                  Limpar recorte
                </button>
              </div>
            </>
          ) : null}
        </div>
      </Card>

      {viewMode === 'pipeline' ? (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="overflow-hidden p-0">
            <div className="flex flex-col gap-4 border-b border-[var(--color-border)] px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Pipeline editorial</p>
                <h2 className="mt-2 text-2xl font-light text-[var(--color-ink)]">Esteira principal por status</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">Leia a operação pela fase de execução e use cada cartão como atalho para refinar o recorte.</p>
              </div>
              <Badge tone="slate">{filteredContents.length} itens no fluxo</Badge>
            </div>

            <div className="grid gap-3 px-6 py-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
              {pipelineData.map((column) => (
                <button
                  key={column.status}
                  type="button"
                  onClick={() => setStatusFilter((current) => (current === column.status ? 'all' : column.status))}
                  className={`rounded-[24px] border px-4 py-4 text-left transition ${
                    statusFilter === column.status
                      ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${statusFilter === column.status ? 'text-white/60' : 'text-[var(--color-text-muted)]'}`}>
                      {CONTENT_STATUS_LABELS[column.status]}
                    </p>
                    <span className={`text-xs ${statusFilter === column.status ? 'text-white/72' : 'text-[var(--color-text-muted)]'}`}>{column.items.length}</span>
                  </div>
                  <p className={`mt-3 text-3xl font-light ${statusFilter === column.status ? 'text-white' : 'text-[var(--color-ink)]'}`}>{column.items.length}</p>
                  <p className={`mt-2 line-clamp-2 text-xs leading-5 ${statusFilter === column.status ? 'text-white/72' : 'text-[var(--color-text-muted)]'}`}>
                    {column.items[0]?.title ?? 'Nenhum item nesta etapa agora.'}
                  </p>
                </button>
              ))}
            </div>

            <div className="border-t border-[var(--color-border)] px-6 py-4 text-sm text-[var(--color-text-muted)]">
              Arraste os cards entre as colunas abaixo para atualizar o status sem abrir o formulário.
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Ritmo imediato</h2>
              <CalendarDays className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
            <div className="mt-4 space-y-3">
              <div className="rounded-[22px] bg-[var(--color-surface)] px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Próxima entrega</p>
                {nextOperationalContent ? (
                  <>
                    <p className="mt-2 font-medium text-[var(--color-ink)]">{nextOperationalContent.title}</p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatDateTime(nextOperationalContent.publishDate ?? nextOperationalContent.deadline)}</p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-[var(--color-text-muted)]">Nenhum slot operacional neste recorte.</p>
                )}
              </div>
              <div className="rounded-[22px] bg-[var(--color-surface)] px-4 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Dia em apoio</p>
                <p className="mt-2 capitalize font-medium text-[var(--color-ink)]">{formatSpotlightHeading(spotlightDate)}</p>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">{spotlightContents.length} itens mapeados para esta data</p>
              </div>
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <Card className="overflow-hidden p-0">
            <div className="flex flex-col gap-4 border-b border-[var(--color-border)] px-6 py-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Semana editorial</p>
                <h2 className="mt-2 text-2xl font-light text-[var(--color-ink)]">{formatSpotlightHeading(spotlightDate)}</h2>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">Selecione o dia para reorganizar a agenda e o spotlight da operação.</p>
              </div>
              <Badge tone="slate">{spotlightContents.length} itens no dia</Badge>
            </div>

            <div className="overflow-x-auto px-6 py-5">
              <div className="grid min-w-[920px] grid-cols-7 gap-3">
                {timelineDays.map((day) => {
                  const dayKey = createDayKey(day);
                  const dayItems = timelineMap[dayKey] ?? [];
                  const isActive = dayKey === timelineAnchor;

                  return (
                    <button
                      key={dayKey}
                      type="button"
                      onClick={() => setTimelineAnchor(dayKey)}
                      className={`min-h-[132px] rounded-[24px] border px-4 py-4 text-left transition ${isActive ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white' : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-white'}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${isActive ? 'text-white/55' : 'text-[var(--color-text-muted)]'}`}>{formatTimelineWeekday(day)}</p>
                          <p className={`mt-1 font-medium ${isActive ? 'text-white' : 'text-[var(--color-ink)]'}`}>{formatTimelineDate(day)}</p>
                        </div>
                        <span className={`text-xs ${isActive ? 'text-white/75' : 'text-[var(--color-text-muted)]'}`}>{dayItems.length}</span>
                      </div>
                      <div className="mt-6 space-y-2">
                        {dayItems.slice(0, 2).map((content) => (
                          <div key={content.id} className={`truncate rounded-full px-3 py-1 text-xs ${isActive ? 'bg-white/10 text-white' : 'bg-white text-[var(--color-text-muted)]'}`}>
                            {content.title}
                          </div>
                        ))}
                        {!dayItems.length ? <p className={`text-xs ${isActive ? 'text-white/55' : 'text-[var(--color-text-muted)]'}`}>Sem itens</p> : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Resumo do dia</h2>
              <CalendarDays className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
            <p className="mt-3 text-sm text-[var(--color-text-muted)]">{formatSpotlightHeading(spotlightDate)}</p>
            <div className="mt-4 space-y-3">
              {spotlightContents.slice(0, 4).map((content) => (
                <button
                  key={content.id}
                  type="button"
                  onClick={() => navigate(`/app/conteudos/${content.id}`)}
                  className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface)] px-4 py-3 text-left transition hover:bg-[var(--color-surface)]"
                >
                  <div>
                    <p className="font-medium text-[var(--color-ink)]">{content.title}</p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatDateTime(content.publishDate ?? content.deadline)}</p>
                  </div>
                  <Badge tone={getStatusTone(content.status)}>{CONTENT_STATUS_LABELS[content.status]}</Badge>
                </button>
              ))}
              {!spotlightContents.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum conteúdo previsto para o dia selecionado.</p> : null}
            </div>
          </Card>
        </div>
      )}

      <div className="space-y-6">
        <div className="space-y-6">
          {filteredContents.length ? (
            viewMode === 'agenda' ? (
              <>
                <section className="rounded-[32px] border border-[var(--color-border-soft)] bg-white p-6 shadow-sm">
                  <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-dashed border-[var(--color-border)] pb-5">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-text-muted)] opacity-80">Dia em destaque</p>
                      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--color-ink)] capitalize">{formatSpotlightHeading(spotlightDate)}</h2>
                      <p className="mt-1.5 text-[13px] font-medium text-[var(--color-text-muted)]">Leitura rápida do dia selecionado na linha semanal, com foco em horário, ownership e campanha.</p>
                    </div>
                    <Badge tone="amber">{spotlightContents.length}</Badge>
                  </div>

                  <div className="space-y-4">
                    {spotlightContents.map((content) => (
                      <React.Fragment key={content.id}>
                        <ContentQueueRow
                          content={content}
                          clientName={clientRecord[content.clientId]?.name}
                          assigneeName={userRecord[content.assigneeId ?? '']?.name}
                          campaignName={campaignRecord[content.campaignId ?? '']?.name}
                          onOpen={() => navigate(`/app/conteudos/${content.id}`)}
                          onEdit={() => {
                            navigate(`/app/conteudos/${content.id}`);
                            setModalMode('edit');
                          }}
                          onDuplicate={() => {
                            const nextId = duplicateContent(content.id);
                            if (nextId) navigate(`/app/conteudos/${nextId}`);
                          }}
                          onArchive={() => handleArchiveContent(content.id)}
                        />
                      </React.Fragment>
                    ))}
                    {!spotlightContents.length ? (
                      <div className="rounded-[24px] border border-dashed border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] p-8 text-center text-sm font-medium text-[var(--color-text-muted)]">
                        Nenhum conteúdo previsto para este dia. Troque o dia na linha semanal ou cadastre um novo slot para a agenda.
                      </div>
                    ) : null}
                  </div>
                </section>

                {agendaSections.map((section) => (
                  <section key={section.id} className={`rounded-[32px] border border-[var(--color-border-soft)] p-6 shadow-sm ${section.accent}`}>
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-dashed border-[var(--color-border)] pb-5">
                      <div>
                        <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)]">{section.title}</h2>
                        <p className="mt-1.5 text-[13px] font-medium text-[var(--color-text-muted)]">{section.description}</p>
                      </div>
                      <Badge tone={section.badge}>{section.items.length}</Badge>
                    </div>

                    <div className="space-y-4">
                      {section.items.map((content) => (
                        <React.Fragment key={content.id}>
                          <ContentQueueRow
                            content={content}
                            clientName={clientRecord[content.clientId]?.name}
                            assigneeName={userRecord[content.assigneeId ?? '']?.name}
                            campaignName={campaignRecord[content.campaignId ?? '']?.name}
                            onOpen={() => navigate(`/app/conteudos/${content.id}`)}
                            onEdit={() => {
                              navigate(`/app/conteudos/${content.id}`);
                              setModalMode('edit');
                            }}
                            onDuplicate={() => {
                              const nextId = duplicateContent(content.id);
                              if (nextId) navigate(`/app/conteudos/${nextId}`);
                            }}
                            onArchive={() => handleArchiveContent(content.id)}
                          />
                        </React.Fragment>
                      ))}
                      {!section.items.length ? (
                        <div className="rounded-[24px] border border-dashed border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] p-8 text-center text-sm font-medium text-[var(--color-text-muted)]">
                          Nenhum item neste recorte.
                        </div>
                      ) : null}
                    </div>
                  </section>
                ))}
              </>
            ) : (
              <div className="overflow-x-auto">
                <div className="grid min-w-[1220px] grid-cols-6 gap-4">
                  {pipelineData.map((column) => (
                    <section
                      key={column.status}
                      onDragOver={(event) => handlePipelineColumnDragOver(event, column.status)}
                      onDrop={(event) => handlePipelineColumnDrop(event, column.status)}
                      className={`rounded-[30px] border bg-[var(--color-surface)] p-4 shadow-[0_14px_40px_rgba(33,33,33,0.06)] transition ${
                        dragOverStatus === column.status
                          ? 'border-[var(--color-ink)] ring-1 ring-[var(--color-ink)]/10'
                          : 'border-[var(--color-border-soft)]'
                      }`}
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">{CONTENT_STATUS_LABELS[column.status]}</p>
                          <div className="mt-1 text-2xl font-light text-[var(--color-ink)]">{column.items.length}</div>
                        </div>
                        <Badge tone={getStatusTone(column.status)}>{column.items.length}</Badge>
                      </div>
                      <div className="space-y-3">
                        {column.items.map((content) => (
                          <article
                            key={content.id}
                            draggable
                            onDragStart={(event) => handleContentDragStart(event, content.id)}
                            onDragEnd={handleContentDragEnd}
                            className={`group relative flex w-full flex-col overflow-hidden rounded-[20px] border border-[var(--color-border)] bg-white p-4 text-left shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-1 hover:border-[var(--color-ink)] hover:shadow-[0_8px_24px_rgba(33,33,33,0.12)] ${
                              draggingContentId === content.id ? 'cursor-grabbing opacity-50 shadow-lg' : 'cursor-grab'
                            }`}
                          >
                            <div className="mb-2.5 flex items-start justify-between gap-2">
                              <div className="flex max-w-[calc(100%-60px)] items-center gap-2">
                                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-black/5 text-[9px] font-bold text-[var(--color-text-muted)]">
                                  {clientRecord[content.clientId]?.name?.charAt(0).toUpperCase() ?? '?'}
                                </div>
                                <span className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">
                                  {clientRecord[content.clientId]?.name ?? 'Cliente removido'}
                                </span>
                              </div>

                              <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    navigate(`/app/conteudos/${content.id}`);
                                  }}
                                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
                                  title="Visualizar conteúdo"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    navigate(`/app/conteudos/${content.id}`);
                                    setModalMode('edit');
                                  }}
                                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
                                  title="Editar conteúdo"
                                >
                                  <PencilLine className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    handleArchiveContent(content.id);
                                  }}
                                  className="flex h-7 w-7 items-center justify-center rounded-full border border-red-200 bg-white text-red-500 transition hover:border-red-400 hover:bg-red-500/10 hover:text-red-600"
                                  title="Excluir conteúdo"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            <button type="button" onClick={() => navigate(`/app/conteudos/${content.id}`)} className="mb-4 block text-left outline-none">
                              <h3 className="line-clamp-2 text-sm font-semibold leading-relaxed text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent-ink)]">
                                {content.title}
                              </h3>
                            </button>

                            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[var(--color-border-soft)] pt-3">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Badge tone={getPriorityTone(content.priority)} className="px-2 py-[2px] text-[9px] uppercase tracking-[0.12em]">
                                  {PRIORITY_LABELS[content.priority]}
                                </Badge>
                                <Badge tone="slate" className="bg-[var(--color-surface-soft)] px-2 py-[2px] text-[9px] uppercase tracking-[0.12em]">
                                  {CHANNEL_LABELS[content.channel]}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1 text-[var(--color-text-muted)]">
                                <Clock3 className="h-3 w-3" />
                                <span className="text-[10px] font-medium tracking-wide">
                                  {formatDateTime(content.publishDate ?? content.deadline).split(' às ')[0]}
                                </span>
                              </div>
                            </div>

































                          </article>
                        ))}
                        {!column.items.length ? <div className="rounded-[24px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm text-[var(--color-text-muted)]">Nenhum item nessa etapa.</div> : null}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            )
          ) : (
            <EmptyState
              title="Nenhum conteúdo encontrado"
              description="Revise os filtros ou cadastre um novo conteúdo para alimentar a mesa editorial."
              action={
                <button type="button" onClick={() => setModalMode('create')} className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black">
                  Criar conteúdo
                </button>
              }
            />
          )}
        </div>

      </div>

      <Modal
        open={Boolean(selectedContent) && modalMode !== 'edit'}
        title={selectedContent?.title ?? 'Detalhes do conteúdo'}
        description="Acompanhe briefing, status, tarefas relacionadas, referências e histórico deste conteúdo em um único contexto."
        onClose={() => navigate('/app/conteudos')}
        size="xl"
      >
        {selectedContent ? (
          <ContentDetailsSidebar
            content={selectedContent}
            clientName={clientRecord[selectedContent.clientId]?.name}
            campaignName={campaignRecord[selectedContent.campaignId ?? '']?.name}
            detailsTasks={detailsTasks}
            detailsResources={detailsResources}
            contentActivities={contentActivities}
            userRecord={userRecord}
            onEdit={() => setModalMode('edit')}
            onDuplicate={() => {
              const nextId = duplicateContent(selectedContent.id);
              if (nextId) navigate(`/app/conteudos/${nextId}`);
            }}
            onArchive={() => handleArchiveContent(selectedContent.id)}
          />
        ) : null}
      </Modal>

      <DeleteConfirmationModal
        open={Boolean(pendingArchiveContent)}
        title={pendingArchiveContent ? `Excluir ${pendingArchiveContent.title}` : 'Excluir conteúdo'}
        description="Confirme a exclusão antes de remover este conteúdo da mesa editorial."
        targetLabel={pendingArchiveContent?.title}
        confirmLabel="Excluir conteúdo"
        onCancel={closeArchiveContentModal}
        onConfirm={confirmArchiveContent}
      />

      <Modal
        open={modalMode !== null}
        title={modalMode === 'create' ? 'Novo conteúdo' : `Editar ${selectedContent?.title ?? 'conteúdo'}`}
        description="Cadastre briefing, canal, responsável, prioridade e publicação para manter a esteira editorial organizada."
        onClose={() => setModalMode(null)}
        size="xl"
      >
        <ContentForm
          initialValues={modalMode === 'edit' ? selectedContent : undefined}
          users={state.users}
          clients={state.clients.filter((client) => client.status !== 'archived')}
          campaigns={state.campaigns.filter((campaign) => campaign.status !== 'archived')}
          onCancel={() => setModalMode(null)}
          onSubmit={async (values) => {
            if (modalMode === 'edit' && selectedContent) {
              updateContent(selectedContent.id, values);
            } else {
              const nextId = addContent(values);
              navigate(`/app/conteudos/${nextId}`);
            }
            setModalMode(null);
          }}
        />
      </Modal>
    </div>
  );
}


