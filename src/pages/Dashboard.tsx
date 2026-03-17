import React, { useMemo, useState } from 'react';
import {
  Users,
  Play,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Monitor,
  Zap,
  MessageSquare,
  Ruler,
  FolderGit2,
  Clapperboard,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Badge } from '../components/ui/Badge';
import { CAMPAIGN_STATUS_LABELS, CONTENT_STATUS_LABELS, formatDateTime, getInitials, startOfWeek, addDays } from '../utils/format';
import { buildRecord, getDashboardSummary, sortByDateAsc, sortByDateDesc } from '../utils/workspace';
import { Activity, Content, User, WorkspaceState } from '../types';

const statusOrder: Content['status'][] = ['idea', 'planned', 'production', 'ready', 'late', 'published'];

const dashboardPanelClass =
  'rounded-[32px] border border-[var(--dashboard-panel-border)] bg-[var(--dashboard-panel-bg)] p-6 shadow-sm backdrop-blur-xl';

const dashboardActionClass =
  'rounded-full border border-[var(--dashboard-panel-soft-border)] bg-white p-2 text-[var(--color-ink)] transition-colors hover:bg-[var(--color-ink)] hover:text-white';

const dashboardBarTrackClass =
  'relative mb-2 flex h-full w-8 items-end justify-center overflow-hidden rounded-xl border border-[var(--dashboard-panel-soft-border)] bg-[var(--dashboard-chart-track)] transition-colors';

const dashboardBarGradientByStatus: Record<Content['status'], string> = {
  idea: 'from-[var(--dashboard-status-idea-soft)] to-[var(--dashboard-status-idea-strong)]',
  planned: 'from-[var(--dashboard-status-planned-soft)] to-[var(--dashboard-status-planned-strong)]',
  production: 'from-[var(--dashboard-status-production-soft)] to-[var(--dashboard-status-production-strong)]',
  ready: 'from-[var(--dashboard-status-ready-soft)] to-[var(--dashboard-status-ready-strong)]',
  late: 'from-[var(--dashboard-status-late-soft)] to-[var(--dashboard-status-late-strong)]',
  published: 'from-[var(--dashboard-status-published-soft)] to-[var(--dashboard-status-published-strong)]',
  archived: 'from-[var(--dashboard-status-idea-soft)] to-[var(--dashboard-status-idea-strong)]',
};

const dashboardStatusLabelClassByStatus: Record<Content['status'], string> = {
  idea: 'text-[var(--dashboard-status-idea-strong)]',
  planned: 'text-[var(--dashboard-status-planned-strong)]',
  production: 'text-[var(--dashboard-status-production-strong)]',
  ready: 'text-[var(--dashboard-status-ready-strong)]',
  late: 'text-[var(--dashboard-status-late-strong)]',
  published: 'text-[var(--dashboard-status-published-strong)]',
  archived: 'text-[var(--dashboard-status-idea-strong)]',
};

function getCampaignStatusTone() {
  return 'green' as const;
}

type DashboardShellProps = {
  state: WorkspaceState;
  currentUser: User | null;
  currentDisplayName: string;
  currentDisplayRole: string;
};

function FilmmakerDashboard({ state, currentDisplayName, currentDisplayRole }: DashboardShellProps) {
  const activeClients = state.clients.filter((client) => client.status === 'active').length;
  const openTasks = state.tasks.filter((task) => !['completed', 'canceled'].includes(task.status));
  const lateTasks = openTasks.filter((task) => task.status === 'late').length;

  return (
    <div className="space-y-8">
      <section className="grid gap-6 rounded-[34px] border border-[var(--color-border-soft)] bg-[radial-gradient(circle_at_top_right,rgba(217,187,114,0.18),transparent_22%),linear-gradient(135deg,#122235_0%,#203753_58%,#35455A_100%)] p-7 text-white shadow-[0_24px_60px_rgba(18,34,53,0.16)] xl:grid-cols-[minmax(0,1.15fr)_340px]">
        <div className="space-y-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/62">Modo filmmaker</p>
          <h1 className="text-5xl font-light tracking-tight">
            Bem-vindo, <span className="font-normal">{currentDisplayName.split(' ')[0]}</span>
          </h1>
          <p className="max-w-3xl text-sm leading-7 text-white/78">
            O workspace já está operando com a fundação de filmmaker. Nesta fase, a navegação, os módulos habilitados e
            o perfil operacional já mudam por workspace enquanto o domínio de projetos e produção entra na próxima etapa.
          </p>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-white/10 p-5 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/62">Clientes ativos</p>
              <p className="mt-3 text-3xl font-semibold text-white">{activeClients}</p>
              <p className="mt-2 text-sm text-white/72">Base compartilhada pronta para futuros projetos audiovisuais.</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/10 p-5 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/62">Demandas abertas</p>
              <p className="mt-3 text-3xl font-semibold text-white">{openTasks.length}</p>
              <p className="mt-2 text-sm text-white/72">Tarefas e operações que depois serão conectadas às etapas.</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-white/10 p-5 backdrop-blur-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/62">Arquivos</p>
              <p className="mt-3 text-3xl font-semibold text-white">{state.resources.length}</p>
              <p className="mt-2 text-sm text-white/72">Biblioteca pronta para assets, referências e entregas.</p>
            </div>
          </div>
        </div>

        <div className="rounded-[30px] border border-white/10 bg-white/10 p-6 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/62">Perfil atual</p>
              <h2 className="mt-3 text-2xl font-light text-white">{currentDisplayRole}</h2>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
              <Clapperboard className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-6 space-y-3">
            <Link to="/app/projetos" className="flex items-center justify-between rounded-[20px] border border-white/10 bg-white/8 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/12">
              Projetos
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/app/producao" className="flex items-center justify-between rounded-[20px] border border-white/10 bg-white/8 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/12">
              Produção
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/app/configuracoes" className="flex items-center justify-between rounded-[20px] border border-white/10 bg-white/8 px-4 py-3 text-sm font-medium text-white transition hover:bg-white/12">
              Configurações do workspace
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-6 rounded-[20px] border border-white/10 bg-black/10 p-4 text-sm text-white/75">
            {lateTasks ? `${lateTasks} tarefa(s) atrasada(s) merecem triagem imediata.` : 'Nenhuma tarefa atrasada no recorte atual.'}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Dashboard() {
  const { state, currentUser } = useAppContext();
  const currentDisplayName = currentUser?.name || state.settings.profileName || 'Workspace User';
  const currentDisplayRole = currentUser?.role || state.settings.role || 'Equipe';

  if (state.settings.workspaceMode !== 'social_media') {
    return (
      <FilmmakerDashboard
        state={state}
        currentUser={currentUser}
        currentDisplayName={currentDisplayName}
        currentDisplayRole={currentDisplayRole}
      />
    );
  }

  return (
    <SocialMediaDashboard
      state={state}
      currentUser={currentUser}
      currentDisplayName={currentDisplayName}
      currentDisplayRole={currentDisplayRole}
    />
  );
}

function SocialMediaDashboard({ state, currentUser, currentDisplayName, currentDisplayRole }: DashboardShellProps) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(1);
  const dashboardLead = {
    name: currentDisplayName,
    role: currentDisplayRole,
    avatarUrl: currentUser?.avatarUrl,
  };

  const summary = useMemo(() => getDashboardSummary(state), [state]);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);
  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);

  const activeContents = state.contents.filter((content) => content.status !== 'archived');
  const totalForBar = Math.max(activeContents.length, 1);
  const onTimePercent = Math.round(
    (activeContents.filter((content) => ['planned', 'published'].includes(content.status)).length / totalForBar) * 100,
  );
  const readyPercent = Math.round((summary.readyContents / totalForBar) * 100);
  const productionPercent = Math.round((summary.contentsInProgress / totalForBar) * 100);
  const latePercent = Math.round((summary.lateContents / totalForBar) * 100);
  const deliveryHealthSegments = [
    {
      label: 'No prazo',
      value: onTimePercent,
      description: 'Janela controlada',
      dotClassName: 'bg-[var(--color-ink)]',
      shellClassName: 'border-[var(--color-ink-faint)] bg-[var(--dashboard-panel-bg)]',
      valueClassName: 'text-[var(--color-ink)]',
    },
    {
      label: 'Prontos',
      value: readyPercent,
      description: 'Liberados para publicar',
      dotClassName: 'bg-[var(--color-accent)]',
      shellClassName: 'border-[var(--color-accent-border)] bg-[var(--color-accent-soft)]',
      valueClassName: 'text-[var(--color-accent-strong)]',
    },
    {
      label: 'Produção',
      value: productionPercent,
      description: 'Em execução no time',
      dotClassName: 'bg-[var(--dashboard-status-production-strong)]',
      shellClassName: 'border-[var(--dashboard-status-production-soft)] bg-white/50',
      valueClassName: 'text-[var(--dashboard-status-production-strong)]',
    },
    {
      label: 'Atrasados',
      value: latePercent,
      description: 'Pedem ação imediata',
      dotClassName: 'bg-[var(--dashboard-status-late-strong)]',
      shellClassName: 'border-[var(--dashboard-status-late-soft)] bg-red-500/5',
      valueClassName: 'text-[var(--dashboard-status-late-strong)]',
    },
  ];
  const deliveryHealthTotal = Math.max(deliveryHealthSegments.reduce((total, item) => total + item.value, 0), 1);

  const upcomingItems = useMemo(
    () =>
      sortByDateAsc<Content>(
        state.contents.filter((content) => !['archived', 'published'].includes(content.status)),
        (content) => content.publishDate ?? content.deadline,
      ).slice(0, 4),
    [state.contents],
  );

  const statusMetrics = statusOrder.map((status) => ({
    status,
    value: state.contents.filter((content) => content.status === status).length,
  }));

  const campaignContentCountRecord = useMemo(
    () =>
      state.contents.reduce<Record<string, number>>((accumulator, content) => {
        if (!content.campaignId) return accumulator;
        accumulator[content.campaignId] = (accumulator[content.campaignId] ?? 0) + 1;
        return accumulator;
      }, {}),
    [state.contents],
  );

  const weekDays = useMemo(() => {
    const start = startOfWeek(new Date(), state.settings.weekStartsOn);
    return Array.from({ length: 5 }, (_, index) => {
      const day = addDays(start, index);
      const items = summary.weeklyContents.filter((content) => {
        const referenceDate = new Date(content.publishDate ?? content.deadline);
        return referenceDate.toDateString() === day.toDateString();
      });
      return { day, items };
    });
  }, [state.settings.weekStartsOn, summary.weeklyContents]);

  const selectedDay = weekDays[selectedDayIndex] ?? weekDays[0];
  const recentActivities = sortByDateDesc<Activity>(state.activities, (activity) => activity.createdAt).slice(0, 6);

  return (
    <>
      <section className="flex flex-col gap-8 pt-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex-1 space-y-6">
          <h1 className="text-5xl font-light tracking-tight">
            Bem-vindo, <span className="font-normal">{currentDisplayName.split(' ')[0]}</span>
          </h1>

          <div className="max-w-3xl rounded-[28px] border border-white/50 bg-white/35 p-4 shadow-sm backdrop-blur-xl">
            <div className="flex h-3 overflow-hidden rounded-full bg-white/55">
              {deliveryHealthSegments.map((segment) => (
                <div
                  key={segment.label}
                  className={segment.dotClassName}
                  style={{ width: `${(segment.value / deliveryHealthTotal) * 100}%` }}
                />
              ))}
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {deliveryHealthSegments.map((segment) => (
                <div
                  key={segment.label}
                  className={`rounded-[20px] border px-4 py-3 shadow-sm backdrop-blur-sm ${segment.shellClassName}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${segment.dotClassName}`} />
                      <span className="text-sm font-medium text-[var(--color-ink)]">{segment.label}</span>
                    </div>
                    <span className={`text-lg font-semibold ${segment.valueClassName}`}>{segment.value}%</span>
                  </div>
                  <p className="mt-2 text-xs text-[var(--color-text-muted)]">{segment.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden">
            <div className="flex px-2 text-sm font-medium text-[var(--color-text-muted)]">
              <div style={{ width: '15%' }}>No prazo</div>
              <div style={{ width: '15%' }}>Prontos</div>
              <div style={{ width: '60%' }}>Produção</div>
              <div style={{ width: '10%' }}>Atrasados</div>
            </div>
            <div className="flex h-12 gap-1.5">
              <div className="flex items-center rounded-full bg-[var(--color-ink)] px-4 text-sm font-medium text-white shadow-sm" style={{ width: '15%' }}>
                {onTimePercent}%
              </div>
              <div className="flex items-center rounded-full bg-[var(--color-accent)] px-4 text-sm font-medium text-[var(--color-ink)] shadow-sm" style={{ width: '15%' }}>
                {readyPercent}%
              </div>
              <div
                className="relative flex items-center overflow-hidden rounded-full border border-white/40 bg-white/20 px-4 text-sm font-medium text-[var(--color-text-muted)] backdrop-blur-sm"
                style={{ width: '60%' }}
              >
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, var(--color-ink) 10px, var(--color-ink) 12px)' }} />
                <span className="relative z-10">{productionPercent}%</span>
              </div>
              <div className="flex items-center justify-center rounded-full border border-[var(--color-ink-faint)] bg-red-500/10 text-sm font-medium text-red-700 backdrop-blur-sm" style={{ width: '10%' }}>
                {latePercent}%
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-8 xl:pt-[5.75rem]">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-white/40 p-2">
              <Users className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
            <div>
              <div className="text-5xl font-light leading-none">{summary.activeClients}</div>
              <div className="mt-1 text-sm font-medium text-[var(--color-text-muted)]">Clientes Ativos</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-white/40 p-2">
              <Play className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
            <div>
              <div className="text-5xl font-light leading-none">{summary.contentsInProgress}</div>
              <div className="mt-1 text-sm font-medium text-[var(--color-text-muted)]">Em Andamento</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-white/40 p-2">
              <Clock className="h-5 w-5 text-red-500" />
            </div>
            <div>
              <div className="text-5xl font-light leading-none text-red-500">{summary.lateContents}</div>
              <div className="mt-1 text-sm font-medium text-[var(--color-text-muted)]">Atrasados</div>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-6">
          <div className="group relative aspect-[4/5] overflow-hidden rounded-[32px] bg-[var(--color-info-soft)] shadow-sm">
            {dashboardLead.avatarUrl ? (
              <img
                src={dashboardLead.avatarUrl}
                alt={dashboardLead.name}
                className="absolute inset-0 h-full w-full object-cover opacity-90 mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_top,rgba(217,187,114,0.36),transparent_34%),linear-gradient(145deg,var(--color-ink)_0%,#24384D_52%,#3A4B61_100%)]">
                <div className="flex h-28 w-28 items-center justify-center rounded-full border border-white/20 bg-white/10 text-4xl font-semibold text-white shadow-[0_20px_44px_rgba(17,27,41,0.32)] backdrop-blur-md">
                  {getInitials(dashboardLead.name)}
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <div className="text-white">
                <h3 className="text-2xl font-medium">{dashboardLead.name}</h3>
                <p className="mt-1 text-sm text-white/70">{dashboardLead.role}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col rounded-[32px] bg-[var(--color-ink)] p-6 text-white shadow-xl">
            <div className="mb-8 flex items-center justify-between">
              <h3 className="text-xl font-medium">Próximas Entregas</h3>
              <div className="text-3xl font-light">{upcomingItems.length}</div>
            </div>

            <div className="flex-1 space-y-6">
              {upcomingItems.map((item, index) => {
                const icons = [Monitor, Zap, MessageSquare, Ruler];
                const Icon = icons[index % icons.length];
                return (
                  <Link key={item.id} to={`/app/conteudos/${item.id}`} className="group flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors group-hover:bg-white/20">
                        <Icon className="h-5 w-5 text-white/80" />
                      </div>
                      <div>
                        <div className="text-[15px] font-medium text-white">{item.title}</div>
                        <div className="mt-0.5 text-xs text-white/40">{formatDateTime(item.publishDate ?? item.deadline)}</div>
                      </div>
                    </div>
                    {item.status === 'ready' ? (
                      <CheckCircle2 className="h-5 w-5 text-[var(--color-info-border)]" />
                    ) : (
                      <div className="h-5 w-5 rounded-full border border-white/20 transition-colors group-hover:border-white/40" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6 xl:col-span-2">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className={`flex flex-col justify-between ${dashboardPanelClass}`}>
              <div>
                <div className="mb-6 flex items-start justify-between">
                  <h3 className="text-xl font-medium">Conteúdos por Status</h3>
                  <Link to="/app/conteudos" className={dashboardActionClass}>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>

                <div className="mb-8 flex items-end gap-3">
                  <div className="text-5xl font-light">{activeContents.length}</div>
                  <div className="pb-1 text-sm font-medium leading-tight text-[var(--color-text-muted)]">
                    Este mês
                    <br />
                    (Total)
                  </div>
                </div>
              </div>

              <div className="relative mt-auto flex h-36 items-end justify-between px-1">
                {statusMetrics.map((item) => {
                  const height = `${Math.max((item.value / Math.max(activeContents.length, 1)) * 100, item.value ? 14 : 0)}%`;
                  return (
                    <div key={item.status} className="group relative flex h-full w-10 cursor-pointer flex-col items-center justify-end">
                      <div className="absolute -top-6 rounded-md border border-[var(--dashboard-panel-soft-border)] bg-white px-2 py-0.5 text-xs font-semibold text-[var(--color-ink)] opacity-0 shadow-sm transition-opacity group-hover:opacity-100">
                        {item.value}
                      </div>
                      <div className={dashboardBarTrackClass}>
                        <div
                          className={`absolute bottom-0 w-full rounded-xl bg-gradient-to-t ${dashboardBarGradientByStatus[item.status]}`}
                          style={{ height }}
                        />
                      </div>
                      <div className={`text-xs font-medium ${dashboardStatusLabelClassByStatus[item.status]}`}>
                        {CONTENT_STATUS_LABELS[item.status]}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className={`group flex flex-col justify-between ${dashboardPanelClass}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-medium">Publicação</h3>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Taxa atual de itens concluídos</p>
                </div>
                <Link to="/app/conteudos" className={`${dashboardActionClass} shadow-sm`}>
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="relative my-6 flex flex-1 items-center justify-center">
                <div className="relative flex h-48 w-48 cursor-pointer items-center justify-center">
                  <div className="absolute inset-0 scale-[0.8] rounded-full bg-[var(--dashboard-publication-glow)] blur-xl transition-transform duration-700 group-hover:scale-[0.95]" />
                  <svg className="absolute h-[115%] w-[115%] rotate-[30deg] animate-[spin_40s_linear_infinite]" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="48" fill="none" stroke="var(--dashboard-publication-stroke-soft)" strokeWidth="1.5" strokeDasharray="4 8" />
                  </svg>
                  <svg className="relative z-10 h-full w-full -rotate-90 transform" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="var(--dashboard-publication-track)" strokeWidth="8" />
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="var(--dashboard-publication-stroke)"
                      strokeWidth="8"
                      strokeDasharray="276"
                      strokeDashoffset={276 - (276 * Math.max(summary.publishedContents, 1)) / Math.max(activeContents.length, 1)}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full border border-white bg-white/70 text-center shadow-[inset_0_2px_10px_rgba(0,0,0,0.04)] backdrop-blur-md">
                    <div className="text-4xl font-light tracking-tight text-[var(--color-ink)]">{summary.publishedContents}</div>
                    <div className="mt-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Publicados</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-dashed border-[var(--dashboard-publication-panel-border)] pt-4 transition-colors group-hover:border-[var(--dashboard-publication-stroke-soft)]">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-[var(--dashboard-publication-stroke)] shadow-[0_0_10px_rgba(156,207,190,0.55)]" />
                  <span className="text-sm font-medium text-[var(--color-ink)]">Concluídos</span>
                </div>
                <div className="text-sm font-semibold">{summary.publishedContents} de {activeContents.length}</div>
              </div>
            </div>
          </div>

          <div className="flex flex-1 flex-col rounded-[32px] border border-white/50 bg-white/80 p-6 shadow-sm backdrop-blur-xl">
            <div className="mb-6 flex items-center justify-between">
              <h3 className="text-xl font-medium">Calendário da Semana</h3>
              <div className="cursor-pointer rounded-full border border-[var(--color-info-border)] bg-white px-4 py-1.5 text-sm font-medium text-[var(--color-text-muted)] transition-colors hover:bg-gray-50">
                Semana Atual
              </div>
            </div>

            <div className="relative mt-2 flex flex-1 flex-col">
              <div className="mb-4 grid grid-cols-5 gap-2">
                {weekDays.map((day, index) => (
                  <button
                    key={day.day.toISOString()}
                    type="button"
                    onClick={() => setSelectedDayIndex(index)}
                    className={`flex flex-col items-center justify-center rounded-2xl border py-2.5 transition-colors ${
                      selectedDayIndex === index
                        ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white shadow-md'
                        : 'border-transparent bg-[var(--color-info-soft)] text-[var(--color-ink)] hover:border-[var(--color-info-border)]'
                    }`}
                  >
                    <div className={`mb-1 text-[11px] font-semibold uppercase tracking-wider ${selectedDayIndex === index ? 'text-white/70' : 'text-[var(--color-text-muted)]'}`}>
                      {day.day.toLocaleDateString('pt-BR', { weekday: 'short' })}
                    </div>
                    <div className="text-xl font-medium leading-none">{day.day.toLocaleDateString('pt-BR', { day: '2-digit' })}</div>
                  </button>
                ))}
              </div>

              <div className="relative flex-1 space-y-3 overflow-y-auto rounded-3xl border border-dashed border-[var(--color-info-border)] bg-white/40 p-4 shadow-[inset_0_2px_10px_rgba(0,0,0,0.02)]">
                {selectedDay?.items.length ? (
                  selectedDay.items.map((item, index) => (
                    <Link
                      key={item.id}
                      to={`/app/conteudos/${item.id}`}
                      className={`group relative flex items-start gap-3 overflow-hidden rounded-2xl p-4 transition-all ${
                        index === 1
                          ? 'bg-[var(--color-ink)] text-white shadow-xl hover:scale-[1.02]'
                          : 'border border-[var(--color-info-border)] bg-white shadow-sm hover:border-[var(--color-ink)] hover:shadow-md'
                      }`}
                    >
                      <div className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${index === 1 ? 'bg-[var(--color-accent)]' : 'bg-[var(--color-accent)]'} shadow-[0_0_8px_rgba(255,209,91,0.6)]`} />
                      <div className="flex-1">
                        <div className="mb-1 flex items-start justify-between">
                          <div className={`text-[15px] font-medium leading-tight ${index === 1 ? 'text-white' : 'text-[var(--color-ink)]'}`}>{item.title}</div>
                          <span className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${index === 1 ? 'bg-[var(--color-accent)] text-black' : 'bg-[var(--color-info-soft)] text-[var(--color-text-muted)]'}`}>
                            {(item.publishDate ?? item.deadline)
                              ? new Date(item.publishDate ?? item.deadline).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
                              : '--:--'}
                          </span>
                        </div>
                        <div className={`text-xs ${index === 1 ? 'text-white/70' : 'text-[var(--color-text-muted)]'}`}>
                          {clientRecord[item.clientId]?.name ?? 'Cliente'} - <span className={index === 1 ? 'font-medium text-white' : 'font-medium text-[var(--color-ink)]'}>{item.channel}</span>
                        </div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[var(--color-text-muted)]">Nenhum conteúdo planejado para esse dia.</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-1 flex-col rounded-[32px] border border-white/50 bg-white/60 p-6 shadow-sm backdrop-blur-xl">
            <div className="mb-4 flex items-center justify-between border-b border-dashed border-[var(--color-info-border)] pb-4">
              <span className="text-[15px] font-medium">Atividades Recentes</span>
              <span className="text-xs text-[var(--color-text-muted)]">Hoje</span>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="border-b border-dashed border-[var(--color-info-border)] pb-4 last:border-0">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-xs">
                      {(userRecord[activity.userId]?.name ?? 'A').slice(0, 1)}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[var(--color-ink)]">{activity.title}</div>
                      <div className="mt-1 text-xs text-[var(--color-text-muted)]">{activity.description}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`relative overflow-hidden ${dashboardPanelClass}`}>
            <div className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 rounded-full bg-[var(--color-accent-glow)] blur-[40px]" />

            <div className="relative mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[var(--dashboard-panel-soft-border)] bg-white/70 shadow-sm">
                  <FolderGit2 className="h-5 w-5 text-[var(--color-text-muted)]" />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--color-text-muted)]">Radar</p>
                  <h3 className="text-base font-semibold text-[var(--color-ink)]">Campanhas em Andamento</h3>
                </div>
              </div>
              <div className="flex h-8 min-w-[32px] items-center justify-center rounded-full bg-[var(--color-success-soft)] px-2.5 text-xs font-bold text-[var(--color-success-ink)] shadow-sm">
                {summary.activeCampaigns.length}
              </div>
            </div>

            <div className="relative z-10 max-h-[320px] space-y-3 overflow-y-auto pr-2 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--color-border-soft)]">
              {summary.activeCampaigns.map((campaign) => (
                <Link
                  key={campaign.id}
                  to={`/app/campanhas/${campaign.id}`}
                  className="group block rounded-[20px] border border-[var(--dashboard-panel-soft-border)] bg-white/60 p-3.5 transition-all hover:-translate-y-1 hover:border-[var(--color-success-border)] hover:bg-white hover:shadow-lg"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-success-soft)]">
                        <div className="h-2.5 w-2.5 rounded-full bg-[var(--color-success-ink)]" />
                        <div className="absolute inset-0 max-h-full max-w-full animate-ping rounded-full bg-[var(--color-success-ink)] opacity-20 duration-1000" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-success-ink)]">{campaign.name}</p>
                        <p className="mt-0.5 truncate text-[11px] font-medium text-[var(--color-text-muted)]">{clientRecord[campaign.clientId]?.name ?? 'Cliente'}</p>
                      </div>
                    </div>
                    
                    <div className="flex shrink-0 flex-col items-end gap-2.5">
                       <Badge tone={getCampaignStatusTone()}>{CAMPAIGN_STATUS_LABELS[campaign.status]}</Badge>
                       <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[var(--color-text-muted)]">
                        <span className="flex items-center gap-1 rounded-md border border-[var(--color-border-soft)] bg-white px-1.5 py-0.5 shadow-sm">
                          <Clock className="h-3 w-3" /> {new Date(campaign.endDate).toLocaleDateString('pt-BR', {day: '2-digit', month: '2-digit'})}
                        </span>
                        <span className="flex items-center gap-1 rounded-md border border-[var(--color-border-soft)] bg-white px-1.5 py-0.5 shadow-sm text-[var(--color-ink)]">
                          <FolderGit2 className="h-3 w-3 text-[var(--color-success-ink)]" /> {campaignContentCountRecord[campaign.id] ?? 0}
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}

              {!summary.activeCampaigns.length && (
                <div className="flex h-24 items-center justify-center rounded-[20px] border border-dashed border-[var(--dashboard-panel-soft-border)] bg-white/40 text-[13px] font-medium text-[var(--color-text-muted)]">
                  Nenhuma campanha ativa no momento.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
