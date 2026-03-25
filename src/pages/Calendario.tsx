import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Film, Grip, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Content, ProjectDeliverable, ProjectStage } from '../types';
import { Badge } from '../components/ui/Badge';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useAppContext } from '../context/AppContext';
import {
  addDays,
  CHANNEL_LABELS,
  CONTENT_STATUS_LABELS,
  DELIVERABLE_STATUS_LABELS,
  formatDate,
  formatMonthLabel,
  formatRelativeDeadline,
  formatWeekdayLabel,
  getMonthGrid,
  isSameDay,
  PROJECT_STAGE_STATUS_LABELS,
  startOfWeek,
} from '../utils/format';
import { buildRecord, findProject, sortByDateAsc } from '../utils/workspace';

type CalendarView = 'day' | 'week' | 'month';
type ProductionEntryKind = 'stage_start' | 'stage_deadline' | 'deliverable';
type ProductionStatus = ProjectStage['status'] | ProjectDeliverable['status'];
type ProductionTone = 'slate' | 'amber' | 'green' | 'red' | 'blue';

type ProductionCalendarEntry = {
  id: string;
  kind: ProductionEntryKind;
  title: string;
  subtitle: string;
  description: string;
  projectId: string;
  clientId: string;
  assigneeId?: string;
  date: string;
  status: ProductionStatus;
  statusLabel: string;
  tone: ProductionTone;
  relativeDeadline: string;
};

function applyDateToTimestamp(source: string | undefined, day: Date) {
  const base = source ? new Date(source) : new Date();
  const next = new Date(day);
  next.setHours(base.getHours() || 10, base.getMinutes() || 0, 0, 0);
  return next.toISOString();
}

function shiftMonth(value: Date, amount: number) {
  const next = new Date(value);
  next.setMonth(next.getMonth() + amount);
  return next;
}

function getViewLabel(view: CalendarView) {
  if (view === 'day') return 'Dia';
  if (view === 'week') return 'Semana';
  return 'Mês';
}

function getProductionTone(status: ProductionStatus): ProductionTone {
  if (status === 'approved' || status === 'delivered' || status === 'completed') return 'green';
  if (status === 'in_review' || status === 'in_progress') return 'blue';
  if (status === 'late' || status === 'rejected') return 'red';
  if (status === 'paused') return 'slate';
  return 'amber';
}

function getProductionKindLabel(kind: ProductionEntryKind) {
  if (kind === 'stage_start') return 'Início da etapa';
  if (kind === 'stage_deadline') return 'Prazo da etapa';
  return 'Entregável';
}

export default function Calendario() {
  const navigate = useNavigate();
  const { state, moveContent } = useAppContext();
  const isFilmmaker = state.settings.workspaceMode === 'filmmaker';

  const [anchorDate, setAnchorDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>('month');
  const [query, setQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState<'all' | keyof typeof CHANNEL_LABELS>('all');
  const [contentStatusFilter, setContentStatusFilter] = useState<'all' | keyof typeof CONTENT_STATUS_LABELS>('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [productionKindFilter, setProductionKindFilter] = useState<'all' | ProductionEntryKind>('all');
  const [productionStatusFilter, setProductionStatusFilter] = useState<'all' | ProductionStatus>('all');
  const [draggedContentId, setDraggedContentId] = useState<string | null>(null);
  const parentRef = React.useRef<HTMLDivElement>(null);

  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);
  const projectRecord = useMemo(() => buildRecord(state.projects), [state.projects]);

  const filteredContents = useMemo(
    () =>
      sortByDateAsc<Content>(
        state.contents.filter((content) => {
          const matchesQuery =
            !query.trim() ||
            `${content.title} ${content.briefing} ${content.caption}`.toLowerCase().includes(query.toLowerCase());
          const matchesClient = clientFilter === 'all' || content.clientId === clientFilter;
          const matchesChannel = channelFilter === 'all' || content.channel === channelFilter;
          const matchesAssignee = assigneeFilter === 'all' || content.assigneeId === assigneeFilter;
          const matchesStatus = contentStatusFilter === 'all' || content.status === contentStatusFilter;
          return content.status !== 'archived' && matchesQuery && matchesClient && matchesChannel && matchesAssignee && matchesStatus;
        }),
        (content) => content.publishDate ?? content.deadline,
      ),
    [assigneeFilter, channelFilter, clientFilter, contentStatusFilter, query, state.contents],
  );

  const productionEntries = useMemo(() => {
    const entries: ProductionCalendarEntry[] = [];

    for (const stage of state.projectStages) {
      if (stage.archivedAt) continue;
      const project = findProject(state.projects, stage.projectId);
      if (!project || project.archivedAt || project.status === 'archived') continue;

      const client = clientRecord[project.clientId];
      const assigneeId = stage.assigneeId ?? project.assigneeId;
      const base = {
        projectId: project.id,
        clientId: project.clientId,
        assigneeId,
        subtitle: `${project.name} • ${client?.name ?? 'Cliente'}`,
        status: stage.status,
        statusLabel: PROJECT_STAGE_STATUS_LABELS[stage.status],
        tone: getProductionTone(stage.status),
      };

      if (stage.startDate) {
        entries.push({
          ...base,
          id: `${stage.id}-start`,
          kind: 'stage_start',
          title: stage.name,
          description: `${stage.stageType} • ${PROJECT_STAGE_STATUS_LABELS[stage.status]}`,
          date: stage.startDate,
          relativeDeadline: formatRelativeDeadline(stage.startDate),
        });
      }

      if (stage.endDate) {
        entries.push({
          ...base,
          id: `${stage.id}-deadline`,
          kind: 'stage_deadline',
          title: stage.name,
          description: `${stage.stageType} • ${PROJECT_STAGE_STATUS_LABELS[stage.status]}`,
          date: stage.endDate,
          relativeDeadline: formatRelativeDeadline(stage.endDate),
        });
      }
    }

    for (const deliverable of state.projectDeliverables) {
      if (deliverable.archivedAt) continue;
      const project = findProject(state.projects, deliverable.projectId);
      if (!project || project.archivedAt || project.status === 'archived' || !deliverable.deliveryDate) continue;

      const client = clientRecord[project.clientId];
      entries.push({
        id: deliverable.id,
        kind: 'deliverable',
        title: deliverable.name,
        subtitle: `${project.name} • ${client?.name ?? 'Cliente'}`,
        description: `${deliverable.format} • v${deliverable.version}`,
        projectId: project.id,
        clientId: project.clientId,
        assigneeId: project.assigneeId,
        date: deliverable.deliveryDate,
        status: deliverable.status,
        statusLabel: DELIVERABLE_STATUS_LABELS[deliverable.status],
        tone: getProductionTone(deliverable.status),
        relativeDeadline: formatRelativeDeadline(deliverable.deliveryDate),
      });
    }

    return sortByDateAsc(entries, (entry) => entry.date);
  }, [clientRecord, state.projectDeliverables, state.projectStages, state.projects]);

  const filteredProductionEntries = useMemo(
    () =>
      productionEntries.filter((entry) => {
        const project = projectRecord[entry.projectId];
        const client = clientRecord[entry.clientId];
        const assignee = userRecord[entry.assigneeId ?? ''];
        const haystack = [
          entry.title,
          entry.subtitle,
          entry.description,
          getProductionKindLabel(entry.kind),
          project?.name ?? '',
          client?.name ?? '',
          assignee?.name ?? '',
        ]
          .join(' ')
          .toLowerCase();
        const matchesQuery = !query.trim() || haystack.includes(query.toLowerCase());
        const matchesClient = clientFilter === 'all' || entry.clientId === clientFilter;
        const matchesProject = projectFilter === 'all' || entry.projectId === projectFilter;
        const matchesAssignee = assigneeFilter === 'all' || entry.assigneeId === assigneeFilter;
        const matchesKind = productionKindFilter === 'all' || entry.kind === productionKindFilter;
        const matchesStatus = productionStatusFilter === 'all' || entry.status === productionStatusFilter;
        return matchesQuery && matchesClient && matchesProject && matchesAssignee && matchesKind && matchesStatus;
      }),
    [
      assigneeFilter,
      clientFilter,
      clientRecord,
      productionEntries,
      productionKindFilter,
      productionStatusFilter,
      projectFilter,
      projectRecord,
      query,
      userRecord,
    ],
  );

  const weekDays = useMemo(() => {
    const start = startOfWeek(anchorDate, state.settings.weekStartsOn);
    return Array.from({ length: 7 }, (_, index) => addDays(start, index));
  }, [anchorDate, state.settings.weekStartsOn]);

  const monthGrid = useMemo(() => getMonthGrid(anchorDate, state.settings.weekStartsOn), [anchorDate, state.settings.weekStartsOn]);

  const socialDayContents = useMemo(
    () => filteredContents.filter((content) => isSameDay(content.publishDate ?? content.deadline, anchorDate)),
    [anchorDate, filteredContents],
  );

  const productionDayEntries = useMemo(
    () => filteredProductionEntries.filter((entry) => isSameDay(entry.date, anchorDate)),
    [anchorDate, filteredProductionEntries],
  );

  const virtualizer = useVirtualizer({
    count: isFilmmaker ? productionDayEntries.length : socialDayContents.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 100,
    overscan: 3,
  });

  const upcomingProductionEntries = useMemo(() => {
    const now = Date.now();
    const nextWeek = now + 604_800_000;
    return filteredProductionEntries.filter((entry) => {
      const time = new Date(entry.date).getTime();
      return time >= now && time <= nextWeek;
    });
  }, [filteredProductionEntries]);

  const handleNavigate = (direction: 'prev' | 'next') => {
    const signal = direction === 'next' ? 1 : -1;
    setAnchorDate((current) => {
      if (view === 'day') return addDays(current, signal);
      if (view === 'week') return addDays(current, signal * 7);
      return shiftMonth(current, signal);
    });
  };

  const renderContentItem = (contentId: string, compact = false) => {
    const content = filteredContents.find((item) => item.id === contentId);
    if (!content) return null;

    return (
      <button
        key={content.id}
        type="button"
        draggable
        onDragStart={(event) => {
          event.dataTransfer.setData('text/plain', content.id);
          setDraggedContentId(content.id);
        }}
        onDragEnd={() => setDraggedContentId(null)}
        onClick={() => navigate(`/app/conteudos/${content.id}`)}
        className={`w-full text-left transition-all ${
          compact
            ? 'group/card flex flex-col rounded-[12px] border border-[var(--color-border-soft)] bg-white px-2.5 py-2 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:border-[var(--color-accent)] hover:shadow-md'
            : 'rounded-2xl border border-[var(--color-border)] bg-white px-3 py-2 hover:border-[var(--color-ink)] hover:shadow-md'
        }`}
      >
        <div className="flex items-start justify-between gap-1">
          <div className="min-w-0 flex-1">
            <p className={`truncate font-semibold text-[var(--color-ink)] ${compact ? 'text-[11px]' : 'text-sm'}`}>{content.title}</p>
            {!compact ? <p className="mt-1 truncate text-xs text-[var(--color-text-muted)]">{clientRecord[content.clientId]?.name ?? 'Cliente'}</p> : null}
          </div>
          <Grip className={`shrink-0 text-[var(--color-text-muted)] transition-opacity ${compact ? 'h-3 w-3 opacity-0 group-hover/card:opacity-100' : 'mt-0.5 h-3.5 w-3.5 opacity-100'}`} />
        </div>
        <div className={`flex items-center justify-between gap-2 text-[var(--color-text-muted)] ${compact ? 'mt-1.5 text-[9px] font-bold uppercase tracking-wider' : 'mt-2 text-[11px] uppercase tracking-[0.14em]'}`}>
          <span className="truncate">{CHANNEL_LABELS[content.channel]}</span>
          <span className="truncate">{CONTENT_STATUS_LABELS[content.status]}</span>
        </div>
      </button>
    );
  };

  const renderProductionItem = (entry: ProductionCalendarEntry, compact = false) => {
    const project = projectRecord[entry.projectId];
    const assignee = userRecord[entry.assigneeId ?? ''];

    return (
      <button
        key={entry.id}
        type="button"
        onClick={() => navigate(`/app/projetos/${entry.projectId}`)}
        className={`w-full text-left transition-all ${
          compact
            ? 'rounded-[12px] border border-[var(--color-border-soft)] bg-white px-2.5 py-2 shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:border-[var(--color-ink)] hover:shadow-md'
            : 'rounded-2xl border border-[var(--color-border)] bg-white px-3 py-3 hover:border-[var(--color-ink)] hover:shadow-md'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className={`truncate font-semibold text-[var(--color-ink)] ${compact ? 'text-[11px]' : 'text-sm'}`}>{entry.title}</p>
            <p className={`mt-1 truncate text-[var(--color-text-muted)] ${compact ? 'text-[10px]' : 'text-xs'}`}>
              {project?.name ?? 'Projeto'} • {getProductionKindLabel(entry.kind)}
            </p>
          </div>
          <Badge tone={entry.tone} className={compact ? 'px-2 py-0.5 text-[9px]' : ''}>
            {entry.statusLabel}
          </Badge>
        </div>
        <div className={`mt-2 flex items-center justify-between gap-2 ${compact ? 'text-[10px]' : 'text-[11px]'} text-[var(--color-text-muted)]`}>
          <span className="truncate">{entry.description}</span>
          <span className="shrink-0">{assignee?.name ?? 'Sem responsável'}</span>
        </div>
      </button>
    );
  };

  const entriesForDate = (day: Date) =>
    isFilmmaker
      ? filteredProductionEntries.filter((entry) => isSameDay(entry.date, day))
      : filteredContents.filter((content) => isSameDay(content.publishDate ?? content.deadline, day));

  return (
    <div className="space-y-8">
      <OperationalHero
        eyebrow={isFilmmaker ? 'Fluxo audiovisual' : 'Planejamento visual'}
        title={isFilmmaker ? 'Calendário de produção' : 'Calendário editorial'}
        description={
          isFilmmaker
            ? 'Visualize gravações, prazos de etapas e entregas finais num calendário focado em produção audiovisual, sem depender da lógica editorial.'
            : 'Navegue por dia, semana e mês para enxergar ritmo de publicação, redistribuir carga e reorganizar a operação com arrastar e soltar.'
        }
        metrics={
          isFilmmaker
            ? [
                {
                  label: 'Itens filtrados',
                  value: filteredProductionEntries.length,
                  description: 'Etapas e entregáveis visíveis no recorte atual do calendário.',
                },
                {
                  label: 'Visão atual',
                  value: getViewLabel(view),
                  description: 'Modo ativo para leitura do fluxo de produção.',
                  tone: 'accent' as const,
                },
                {
                  label: 'Próximos 7 dias',
                  value: upcomingProductionEntries.length,
                  description: 'Marcos que entram em janela crítica de produção nesta semana.',
                },
              ]
            : [
                {
                  label: 'Itens filtrados',
                  value: filteredContents.length,
                  description: 'Conteúdos visíveis no recorte atual do calendário.',
                },
                {
                  label: 'Visão atual',
                  value: getViewLabel(view),
                  description: 'Modo ativo para leitura e organização da agenda.',
                  tone: 'accent' as const,
                },
                {
                  label: 'Mês',
                  value: formatMonthLabel(anchorDate),
                  description: 'Janela principal exibida no planejamento agora.',
                },
              ]
        }
        aside={
          isFilmmaker ? (
            <>
              <div className="rounded-[32px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[0_18px_44px_rgba(173,130,43,0.12)]">
                <h2 className="text-lg font-medium text-[var(--color-text-muted)]">Radar do dia</h2>
                <div className="mt-4 space-y-3">
                  {productionDayEntries.slice(0, 4).map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => navigate(`/app/projetos/${entry.projectId}`)}
                      className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface)] px-4 py-3 text-left transition hover:bg-white"
                    >
                      <div>
                        <p className="font-medium text-[var(--color-ink)]">{entry.title}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{getProductionKindLabel(entry.kind)}</p>
                      </div>
                      <Badge tone={entry.tone}>{entry.statusLabel}</Badge>
                    </button>
                  ))}
                  {!productionDayEntries.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum marco filtrado para a data selecionada.</p> : null}
                </div>
              </div>

              <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
                <h2 className="text-lg font-medium text-[var(--color-ink)]">Janelas críticas</h2>
                <div className="mt-4 space-y-3">
                  {upcomingProductionEntries.slice(0, 4).map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => navigate(`/app/projetos/${entry.projectId}`)}
                      className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface)] px-4 py-3 text-left transition hover:bg-white"
                    >
                      <div>
                        <p className="font-medium text-[var(--color-ink)]">{entry.title}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{entry.relativeDeadline}</p>
                      </div>
                      <Badge tone={entry.tone}>{getProductionKindLabel(entry.kind)}</Badge>
                    </button>
                  ))}
                  {!upcomingProductionEntries.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhuma entrega ou prazo crítico nos próximos 7 dias.</p> : null}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-[32px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[0_18px_44px_rgba(173,130,43,0.12)]">
                <h2 className="text-lg font-medium text-[var(--color-text-muted)]">Reagendamento rápido</h2>
                <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">
                  No modo mensal, arraste conteúdos entre dias para redistribuir publicações sem sair do planejamento.
                </p>
              </div>

              <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
                <h2 className="text-lg font-medium text-[var(--color-ink)]">Resumo do dia</h2>
                <div className="mt-4 space-y-3">
                  {socialDayContents.slice(0, 4).map((content) => (
                    <button
                      key={content.id}
                      type="button"
                      onClick={() => navigate(`/app/conteudos/${content.id}`)}
                      className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface)] px-4 py-3 text-left transition hover:bg-white"
                    >
                      <div>
                        <p className="font-medium text-[var(--color-ink)]">{content.title}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{CHANNEL_LABELS[content.channel]}</p>
                      </div>
                      <Badge tone={content.status === 'late' ? 'red' : content.status === 'ready' || content.status === 'published' ? 'green' : 'amber'}>
                        {CONTENT_STATUS_LABELS[content.status]}
                      </Badge>
                    </button>
                  ))}
                  {!socialDayContents.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum item filtrado para a data selecionada.</p> : null}
                </div>
              </div>
            </>
          )
        }
        sectionClassName="xl:grid-cols-[minmax(0,1.15fr)_340px]"
      />

      <Card>
        {isFilmmaker ? (
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_180px_180px_190px_180px_180px_auto]">
            <label className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por etapa, entrega, projeto ou cliente"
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
            <select value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
              <option value="all">Todos os projetos</option>
              {state.projects.filter((project) => project.status !== 'archived').map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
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
            <select value={productionKindFilter} onChange={(event) => setProductionKindFilter(event.target.value as typeof productionKindFilter)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
              <option value="all">Todos os marcos</option>
              <option value="stage_start">Início da etapa</option>
              <option value="stage_deadline">Prazo da etapa</option>
              <option value="deliverable">Entregável</option>
            </select>
            <select value={productionStatusFilter} onChange={(event) => setProductionStatusFilter(event.target.value as typeof productionStatusFilter)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
              <option value="all">Todos os status</option>
              <option value="pending">Pendente</option>
              <option value="in_progress">Em andamento</option>
              <option value="completed">Concluída</option>
              <option value="late">Atrasada</option>
              <option value="paused">Pausada</option>
              <option value="in_review">Em revisão</option>
              <option value="approved">Aprovado</option>
              <option value="delivered">Entregue</option>
              <option value="rejected">Rejeitado</option>
            </select>
            <div className="flex items-center rounded-full border border-[var(--color-border)] bg-white/80 p-1">
              {(['day', 'week', 'month'] as CalendarView[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setView(option)}
                  className={`rounded-full px-4 py-2 text-sm transition ${view === option ? 'bg-[var(--color-ink)] text-white' : 'text-[var(--color-text-muted)]'}`}
                >
                  {getViewLabel(option)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_repeat(4,170px)_auto]">
            <label className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por título, briefing ou legenda"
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
            <select value={channelFilter} onChange={(event) => setChannelFilter(event.target.value as typeof channelFilter)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
              <option value="all">Todos os canais</option>
              {Object.entries(CHANNEL_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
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
            <select value={contentStatusFilter} onChange={(event) => setContentStatusFilter(event.target.value as typeof contentStatusFilter)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
              <option value="all">Todos os status</option>
              {Object.entries(CONTENT_STATUS_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <div className="flex items-center rounded-full border border-[var(--color-border)] bg-white/80 p-1">
              {(['day', 'week', 'month'] as CalendarView[]).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setView(option)}
                  className={`rounded-full px-4 py-2 text-sm transition ${view === option ? 'bg-[var(--color-ink)] text-white' : 'text-[var(--color-text-muted)]'}`}
                >
                  {getViewLabel(option)}
                </button>
              ))}
            </div>
          </div>
        )}
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] bg-gradient-to-r from-white/40 to-transparent px-6 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => handleNavigate('prev')} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/60 text-[var(--color-text-muted)] shadow-sm transition-all hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => handleNavigate('next')} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/60 text-[var(--color-text-muted)] shadow-sm transition-all hover:border-[var(--color-ink)] hover:bg-[var(--color-ink)] hover:text-white">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div>
              <h2 className="text-3xl font-medium tracking-tight text-[var(--color-ink)] capitalize">{formatMonthLabel(anchorDate)}</h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {isFilmmaker ? filteredProductionEntries.length : filteredContents.length} {isFilmmaker ? 'marcos' : 'conteúdos'} visíveis com os filtros atuais
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-[20px] bg-[var(--color-surface)] px-4 py-2 text-sm text-[var(--color-text-muted)] shadow-sm">
            <Badge tone="blue">{isFilmmaker ? 'Produção' : 'Dica'}</Badge>
            <span>
              {isFilmmaker
                ? 'Clique em uma etapa ou entrega para abrir o projeto associado.'
                : view === 'month'
                  ? 'Arraste cards entre dias para reagendar.'
                  : 'Clique em um item para abrir os detalhes do conteúdo.'}
            </span>
          </div>
        </div>

        {view === 'day' ? (
          <div className="p-5">
            <div className="mb-5 rounded-[24px] bg-[var(--color-surface)] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{formatWeekdayLabel(anchorDate, 'long')}</p>
              <h3 className="mt-2 text-2xl font-medium text-[var(--color-ink)]">{formatDate(anchorDate.toISOString(), { weekday: 'long', month: 'long', day: '2-digit' })}</h3>
            </div>
            {isFilmmaker ? (
              productionDayEntries.length ? (
                <div
                  ref={parentRef}
                  className="h-[500px] overflow-auto pr-1"
                >
                  <div
                    style={{
                      height: `${virtualizer.getTotalSize()}px`,
                      width: '100%',
                      position: 'relative',
                    }}
                  >
                    {virtualizer.getVirtualItems().map((virtualRow) => {
                      const entry = productionDayEntries[virtualRow.index];
                      return (
                        <div
                          key={virtualRow.key}
                          data-index={virtualRow.index}
                          ref={virtualizer.measureElement}
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            transform: `translateY(${virtualRow.start}px)`,
                            paddingBottom: '12px',
                          }}
                        >
                          {renderProductionItem(entry)}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <EmptyState title="Nenhum marco neste dia" description="Mude a data ou ajuste os filtros para encontrar etapas e entregas no calendário de produção." />
              )
            ) : socialDayContents.length ? (
              <div
                ref={parentRef}
                className="h-[500px] overflow-auto pr-1"
              >
                <div
                  style={{
                    height: `${virtualizer.getTotalSize()}px`,
                    width: '100%',
                    position: 'relative',
                  }}
                >
                  {virtualizer.getVirtualItems().map((virtualRow) => {
                    const content = socialDayContents[virtualRow.index];
                    return (
                      <div
                        key={virtualRow.key}
                        data-index={virtualRow.index}
                        ref={virtualizer.measureElement}
                        style={{
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          width: '100%',
                          transform: `translateY(${virtualRow.start}px)`,
                          paddingBottom: '12px',
                        }}
                      >
                        {renderContentItem(content.id)}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <EmptyState title="Nenhum conteúdo neste dia" description="Mude a data ou ajuste os filtros para encontrar itens no calendário editorial." />
            )}
          </div>
        ) : null}

        {view === 'week' ? (
          <div className="grid gap-px bg-[var(--color-border)] md:grid-cols-7">
            {weekDays.map((day) => {
              const items = entriesForDate(day);
              return (
                <div key={day.toISOString()} className="min-h-[520px] bg-[var(--color-surface)] p-4">
                  <div className="mb-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{formatWeekdayLabel(day)}</p>
                    <p className="mt-1 text-2xl font-light text-[var(--color-ink)]">{new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(day)}</p>
                  </div>
                  <div className="space-y-3">
                    {isFilmmaker
                      ? (items as ProductionCalendarEntry[]).map((entry) => renderProductionItem(entry, true))
                      : (items as Content[]).map((content) => renderContentItem(content.id, true))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {view === 'month' ? (
          <div className="flex flex-col">
            <div className="grid grid-cols-7 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
              {weekDays.slice(0, 7).map((day) => (
                <div key={day.toISOString()} className="px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
                  {formatWeekdayLabel(day, 'short')}
                </div>
              ))}
            </div>
            <div className="grid gap-px bg-[var(--color-border-soft)] md:grid-cols-7">
              {monthGrid.map((day) => {
                const items = entriesForDate(day);
                const isOutsideMonth = day.getMonth() !== anchorDate.getMonth();
                const isToday = isSameDay(day, new Date());

                return (
                  <div
                    key={day.toISOString()}
                    onDragOver={(event) => {
                      if (!isFilmmaker) event.preventDefault();
                    }}
                    onDrop={(event) => {
                      if (isFilmmaker) return;
                      event.preventDefault();
                      const contentId = event.dataTransfer.getData('text/plain') || draggedContentId;
                      const content = filteredContents.find((item) => item.id === contentId);
                      if (content) {
                        moveContent(content.id, applyDateToTimestamp(content.publishDate ?? content.deadline, day));
                      }
                      setDraggedContentId(null);
                    }}
                    className={`group min-h-[160px] p-2.5 transition-all duration-300 ${isOutsideMonth ? 'bg-[var(--color-bg-base)] opacity-60 shadow-[inset_0_0_20px_rgba(23,34,48,0.02)] hover:opacity-100' : 'bg-white hover:bg-[var(--color-surface)]'} ${isToday ? 'bg-[var(--color-info-soft)]/20 shadow-[inset_0_0_0_1px_var(--color-info-border)]' : ''}`}
                  >
                    <div className="mb-2 flex items-center justify-between px-1">
                      <div className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${isToday ? 'bg-[var(--color-ink)] text-white shadow-md' : isOutsideMonth ? 'text-[var(--color-text-muted)]' : 'text-[var(--color-ink)]'} transition-transform group-hover:scale-110`}>
                        {new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(day)}
                      </div>
                      {isToday ? <span className="rounded-full bg-[var(--color-ink)]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink)]">Hoje</span> : null}
                    </div>
                    <div className="space-y-1.5 overflow-hidden">
                      {isFilmmaker
                        ? (items as ProductionCalendarEntry[]).slice(0, 3).map((entry) => renderProductionItem(entry, true))
                        : (items as Content[]).slice(0, 3).map((content) => renderContentItem(content.id, true))}
                      {items.length > 3 ? (
                        <div className="px-1 py-0.5 text-xs font-medium text-[var(--color-text-muted)]">
                          +{items.length - 3} itens
                        </div>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
