import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Grip, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Content } from '../types';
import { Badge } from '../components/ui/Badge';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { useAppContext } from '../context/AppContext';
import {
  addDays,
  CHANNEL_LABELS,
  CONTENT_STATUS_LABELS,
  formatDateTime,
  formatMonthLabel,
  formatWeekdayLabel,
  getMonthGrid,
  isSameDay,
  startOfWeek,
} from '../utils/format';
import { buildRecord, sortByDateAsc } from '../utils/workspace';

type CalendarView = 'day' | 'week' | 'month';

function applyDateToTimestamp(source: string | undefined, day: Date) {
  const base = source ? new Date(source) : new Date();
  const next = new Date(day);
  next.setHours(base.getHours() || 10, base.getMinutes() || 0, 0, 0);
  return next.toISOString();
}

export default function Calendario() {
  const navigate = useNavigate();
  const { state, moveContent } = useAppContext();

  const [anchorDate, setAnchorDate] = useState(new Date());
  const [view, setView] = useState<CalendarView>('month');
  const [query, setQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('all');
  const [channelFilter, setChannelFilter] = useState<'all' | keyof typeof CHANNEL_LABELS>('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | keyof typeof CONTENT_STATUS_LABELS>('all');
  const [draggedContentId, setDraggedContentId] = useState<string | null>(null);

  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);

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
          const matchesStatus = statusFilter === 'all' || content.status === statusFilter;
          return content.status !== 'archived' && matchesQuery && matchesClient && matchesChannel && matchesAssignee && matchesStatus;
        }),
        (content) => content.publishDate ?? content.deadline,
      ),
    [assigneeFilter, channelFilter, clientFilter, query, state.contents, statusFilter],
  );

  const weekDays = useMemo(() => {
    const start = startOfWeek(anchorDate, state.settings.weekStartsOn);
    return Array.from({ length: 7 }, (_, index) => addDays(start, index));
  }, [anchorDate, state.settings.weekStartsOn]);

  const monthGrid = useMemo(() => getMonthGrid(anchorDate, state.settings.weekStartsOn), [anchorDate, state.settings.weekStartsOn]);

  const dayContents = useMemo(
    () => filteredContents.filter((content) => isSameDay(content.publishDate ?? content.deadline, anchorDate)),
    [anchorDate, filteredContents],
  );

  const handleNavigate = (direction: 'prev' | 'next') => {
    const amount = view === 'day' ? 1 : view === 'week' ? 7 : 30;
    setAnchorDate((current) => addDays(current, direction === 'next' ? amount : -amount));
  };

  const renderItem = (contentId: string, compact = false) => {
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
        onClick={() => navigate(`/conteudos/${content.id}`)}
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
          {content.status === 'late' && <span className="h-2 w-2 rounded-full bg-red-500 shrink-0" />}
          {content.status === 'ready' && <span className="h-2 w-2 rounded-full bg-green-500 shrink-0" />}
          {content.status === 'published' && <span className="h-2 w-2 rounded-full bg-[var(--color-ink)] shrink-0" />}
          {['idea', 'planned', 'production'].includes(content.status) && <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />}
          {!compact ? <span>{CONTENT_STATUS_LABELS[content.status]}</span> : null}
        </div>
      </button>
    );
  };

  return (
    <div className="space-y-8">
      <OperationalHero
        eyebrow="Planejamento visual"
        title="Calendário editorial"
        description="Navegue por dia, semana e mês para enxergar ritmo de publicação, redistribuir carga e reorganizar a operação com arrastar e soltar."
        metrics={[
          {
            label: 'Itens filtrados',
            value: filteredContents.length,
            description: 'Conteúdos visíveis no recorte atual do calendário.',
          },
          {
            label: 'Visao atual',
            value: view.charAt(0).toUpperCase() + view.slice(1),
            description: 'Modo ativo para leitura e organização da agenda.',
            tone: 'accent',
          },
          {
            label: 'Mês',
            value: formatMonthLabel(anchorDate),
            description: 'Janela principal exibida no planejamento agora.',
          },
        ]}
        aside={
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
                {dayContents.slice(0, 4).map((content) => (
                  <button
                    key={content.id}
                    type="button"
                    onClick={() => navigate(`/conteudos/${content.id}`)}
                    className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface)] px-4 py-3 text-left transition hover:bg-[var(--color-surface)]"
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
                {!dayContents.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum item filtrado para a data selecionada.</p> : null}
              </div>
            </div>
          </>
        }
        sectionClassName="xl:grid-cols-[minmax(0,1.15fr)_340px]"
      />

      <Card>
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
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} className="rounded-full border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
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
                {option === 'day' ? 'Dia' : option === 'week' ? 'Semana' : 'Mês'}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-col gap-4 border-b border-[var(--color-border)] px-6 py-6 lg:flex-row lg:items-center lg:justify-between bg-gradient-to-r from-white/40 to-transparent">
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
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">{filteredContents.length} conteúdos visíveis com os filtros atuais</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-[20px] bg-[var(--color-surface)] px-4 py-2 text-sm text-[var(--color-text-muted)] shadow-sm">
            <Badge tone="blue">{view === 'month' ? 'Dica' : 'Dica'}</Badge> 
            <span>{view === 'month' ? 'Arraste cards entre dias para reagendar.' : 'Clique em um item para abrir os detalhes do conteúdo.'}</span>
          </div>
        </div>

        {view === 'day' ? (
          <div className="p-5">
            <div className="mb-5 rounded-[24px] bg-[var(--color-surface)] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{formatWeekdayLabel(anchorDate, 'long')}</p>
              <h3 className="mt-2 text-2xl font-medium text-[var(--color-ink)]">{formatDateTime(anchorDate.toISOString())}</h3>
            </div>
            {dayContents.length ? (
              <div className="space-y-3">{dayContents.map((content) => renderItem(content.id))}</div>
            ) : (
              <EmptyState title="Nenhum conteúdo neste dia" description="Mude a data ou ajuste os filtros para encontrar itens no calendário editorial." />
            )}
          </div>
        ) : null}

        {view === 'week' ? (
          <div className="grid gap-px bg-[var(--color-border)] md:grid-cols-7">
            {weekDays.map((day) => {
              const items = filteredContents.filter((content) => isSameDay(content.publishDate ?? content.deadline, day));
              return (
                <div key={day.toISOString()} className="min-h-[520px] bg-[var(--color-surface)] p-4">
                  <div className="mb-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{formatWeekdayLabel(day)}</p>
                    <p className="mt-1 text-2xl font-light text-[var(--color-ink)]">{new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(day)}</p>
                  </div>
                  <div className="space-y-3">{items.map((content) => renderItem(content.id, true))}</div>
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
                const items = filteredContents.filter((content) => isSameDay(content.publishDate ?? content.deadline, day));
                const isOutsideMonth = day.getMonth() !== anchorDate.getMonth();
                const isToday = isSameDay(day, new Date());
                return (
                  <div
                    key={day.toISOString()}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      const contentId = event.dataTransfer.getData('text/plain') || draggedContentId;
                      const content = filteredContents.find((item) => item.id === contentId);
                      if (content) {
                        moveContent(content.id, applyDateToTimestamp(content.publishDate ?? content.deadline, day));
                      }
                      setDraggedContentId(null);
                    }}
                    className={`group min-h-[160px] p-2.5 transition-all duration-300 ${isOutsideMonth ? 'bg-[var(--color-bg-base)] text-opacity-40 blur-[2px] opacity-60 hover:opacity-100 hover:blur-none shadow-[inset_0_0_20px_rgba(23,34,48,0.02)]' : 'bg-white hover:bg-[var(--color-surface)]'} ${isToday ? 'bg-[var(--color-info-soft)]/20 shadow-[inset_0_0_0_1px_var(--color-info-border)]' : ''}`}
                  >
                    <div className="mb-2 flex items-center justify-between px-1">
                      <div className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${isToday ? 'bg-[var(--color-ink)] text-white shadow-md' : isOutsideMonth ? 'text-[var(--color-text-muted)]' : 'text-[var(--color-ink)]'} transition-transform group-hover:scale-110`}>
                        {new Intl.DateTimeFormat('pt-BR', { day: '2-digit' }).format(day)}
                      </div>
                      {isToday ? <span className="rounded-full bg-[var(--color-ink)]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-ink)]">Hoje</span> : null}
                    </div>
                    <div className="space-y-1.5 overflow-hidden">
                      {items.slice(0, 3).map((content) => renderItem(content.id, true))}
                      {items.length > 3 ? (
                        <div className="px-1 py-0.5 text-xs font-medium text-[var(--color-text-muted)] hover:text-[var(--color-ink)] cursor-pointer">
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


