import type { LucideIcon } from 'lucide-react';
import {
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  Clapperboard,
  Film,
  FolderKanban,
  FolderOpenDot,
  LayoutGrid,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingHeroAlt } from '../components/layout/LandingHeroAlt';
import Grainient from '../components/ui/Grainient';

type IconCard = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const stats = [
  { value: '3', label: 'modos operacionais', detail: 'social media, filmmaker e híbrido' },
  { value: '8', label: 'módulos conectados', detail: 'clientes, calendário, tarefas, arquivos e mais' },
  { value: '1', label: 'workspace central', detail: 'menos troca de contexto, mais execução' },
];

const modes: IconCard[] = [
  {
    icon: MonitorPlay,
    title: 'Social Media',
    description: 'Calendário editorial, conteúdo e entregas no mesmo fluxo.',
  },
  {
    icon: Clapperboard,
    title: 'Filmmaker',
    description: 'Produção, cronograma, captação e pós na mesma leitura.',
  },
  {
    icon: Workflow,
    title: 'Híbrido',
    description: 'Conteúdo e produção no mesmo workspace, sem dividir a operação.',
  },
];

const modules: IconCard[] = [
  {
    icon: Users,
    title: 'Clientes centralizados',
    description: 'Briefings, responsáveis, status e histórico acessíveis sem planilhas paralelas.',
  },
  {
    icon: FolderKanban,
    title: 'Campanhas e conteúdos',
    description: 'Planeje publicações, distribua tarefas e acompanhe criação, revisão e aprovação.',
  },
  {
    icon: Film,
    title: 'Projetos e produção',
    description: 'Do kickoff ao set: etapas, prioridades, dependências e execução em tempo real.',
  },
  {
    icon: CalendarRange,
    title: 'Calendário, tarefas e arquivos',
    description: 'Tudo que precisa sair hoje aparece junto, com contexto suficiente para agir rápido.',
  },
];

const flow = [
  'Demandas entram como clientes, campanhas ou projetos.',
  'Responsáveis e prazos seguem visíveis na execução.',
  'A entrega sai com menos ruído e mais previsibilidade.',
];

const howItWorks = [
  {
    step: '01',
    title: 'Centralize a entrada',
    description: 'Cliente, briefing e prazo já entram no mesmo contexto.',
    icon: Users,
    chips: ['cliente', 'briefing', 'prazo'],
    rows: ['cliente vinculado', 'briefing recebido', 'prazo definido'],
  },
  {
    step: '02',
    title: 'Execute com clareza',
    description: 'O time vê calendário, produção e aprovação no mesmo fluxo.',
    icon: Workflow,
    chips: ['agenda', 'produção', 'aprovação'],
    rows: ['agenda do dia', 'etapa atual', 'próxima ação'],
  },
  {
    step: '03',
    title: 'Entregue sem ruído',
    description: 'Status, arquivos e handoff seguem visíveis até a saída final.',
    icon: CheckCircle2,
    chips: ['status', 'arquivos', 'handoff'],
    rows: ['arquivo final', 'status claro', 'entrega concluída'],
  },
];

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-soft)] bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.26em] text-[var(--color-text-muted)] shadow-sm">
        {eyebrow}
      </span>
      <h2 className="mt-6 text-4xl font-semibold tracking-[-0.05em] text-[var(--color-ink)] sm:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base leading-7 text-[var(--color-text-muted)] sm:text-lg">
        {description}
      </p>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="bg-[var(--color-surface)] text-[var(--color-ink)]">
      <div className="fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-6">
        <header className="relative mx-auto max-w-7xl overflow-hidden rounded-[1.9rem] border border-white/65 bg-[linear-gradient(180deg,rgba(255,255,255,0.9),rgba(245,249,255,0.78))] shadow-[0_26px_80px_rgba(23,34,48,0.12)] backdrop-blur-2xl">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_left_top,rgba(255,186,163,0.2),transparent_24%),radial-gradient(circle_at_right_top,rgba(149,178,208,0.18),transparent_26%)]" />
          <div className="relative flex items-center gap-4 px-4 py-3 sm:px-5">
            <Link className="group flex min-w-0 items-center gap-3 rounded-[1.25rem] pr-2 transition" to="/">
              <div className="relative grid h-11 w-11 shrink-0 grid-cols-2 gap-1 rounded-[1rem] bg-[var(--color-ink)] p-2 shadow-[0_12px_30px_rgba(23,34,48,0.16)] transition group-hover:translate-y-[-1px]">
                <span className="absolute inset-0 rounded-[1rem] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.16),transparent_50%)]" />
                <span className="rounded-full bg-white" />
                <span className="rounded-full bg-[var(--color-accent)]" />
                <span className="rounded-full bg-[var(--color-info-border)]" />
                <span className="rounded-full bg-white/70" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-[15px] font-semibold leading-none tracking-[-0.03em] text-[var(--color-ink)]">
                    Crextio
                  </p>
                  <span className="hidden rounded-full border border-[var(--color-border-soft)] bg-white/78 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)] sm:inline-flex">
                    Creative Ops
                  </span>
                </div>
                <p className="mt-1 hidden text-xs text-[var(--color-text-muted)] lg:block">
                  clientes, conteúdo e produção no mesmo workspace
                </p>
              </div>
            </Link>

            <nav className="mx-auto hidden items-center gap-1 lg:flex">
              {[
                ['Como funciona', '#como-funciona'],
                ['Modos', '#modos'],
                ['Workspace', '#modulos'],
              ].map(([label, href]) => (
                <a
                  key={href}
                  className="rounded-full px-4 py-2 text-sm font-medium text-[var(--header-item-text)] transition hover:bg-white/72 hover:text-[var(--color-ink)]"
                  href={href}
                >
                  {label}
                </a>
              ))}
            </nav>

            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <Link
                className="hidden rounded-full border border-transparent px-4 py-2 text-sm font-medium text-[var(--header-item-text)] transition hover:border-white/70 hover:bg-white/72 hover:text-[var(--color-ink)] sm:inline-flex"
                to="/auth"
              >
                Entrar
              </Link>
              <Link
                className="inline-flex items-center gap-2 rounded-full border border-[#213245] bg-[linear-gradient(135deg,#172230,#2d4869)] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(23,34,48,0.2)] transition hover:translate-y-[-1px] hover:shadow-[0_20px_45px_rgba(23,34,48,0.24)] sm:px-5"
                to="/auth"
              >
                Abrir plataforma
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </header>
      </div>

      <main>
        <LandingHeroAlt />

        <section className="px-4 py-24 sm:px-6" id="como-funciona">
          <div className="mx-auto max-w-7xl">
            <SectionTitle
              description="Três blocos curtos explicam como o sistema funciona na prática."
              eyebrow="Como funciona"
              title="O produto fica mais claro quando cada etapa aparece separada."
            />

            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {howItWorks.map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    key={item.title}
                    className="rounded-[2rem] border border-[var(--color-border-soft)] bg-white p-6 shadow-[0_24px_70px_rgba(23,34,48,0.06)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <span className="inline-flex rounded-full border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                        etapa {item.step}
                      </span>
                      <div className="rounded-[1.2rem] bg-[var(--color-ink)] p-3 text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <h3 className="mt-6 text-2xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
                      {item.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-[var(--color-text-muted)]">
                      {item.description}
                    </p>

                    <div className="mt-6 rounded-[1.6rem] bg-[var(--color-surface-soft)] p-4">
                      <div className="space-y-3">
                        {item.rows.map((row) => (
                          <div key={row} className="flex items-center gap-3 rounded-[1.1rem] bg-white px-4 py-3 shadow-sm">
                            <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
                            <span className="text-sm font-medium text-[var(--color-ink)]">{row}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {item.chips.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-[var(--color-border-soft)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-muted)]"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="hidden relative overflow-hidden px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,158,122,0.24),transparent_28%),radial-gradient(circle_at_top_right,rgba(94,156,255,0.18),transparent_26%),linear-gradient(180deg,#f8fbff_0%,#eef4fa_100%)]" />
          <div className="relative mx-auto max-w-7xl">
            <div className="overflow-hidden rounded-[2.8rem] border border-white/70 bg-[linear-gradient(135deg,rgba(255,255,255,0.92),rgba(246,250,255,0.88))] p-6 shadow-[0_35px_120px_rgba(23,34,48,0.12)] sm:p-8 lg:p-10">
              <div className="grid gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center">
                <div className="max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-soft)] bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-text-muted)] shadow-sm">
                    <Sparkles className="h-4 w-4 text-[var(--color-accent-strong)]" />
                    Operação criativa centralizada
                  </span>

                  <h1 className="mt-8 text-5xl font-semibold tracking-[-0.07em] text-[var(--color-ink)] sm:text-6xl xl:text-7xl">
                    O sistema certo
                    <span className="block text-[#95a3b6]">para campanhas, conteúdo e produção</span>
                  </h1>

                  <p className="mt-6 max-w-xl text-lg leading-8 text-[var(--color-text-muted)]">
                    O Crextio une clientes, calendário, tarefas, arquivos e execução em uma interface clara para times de social media, filmmaker e operações híbridas.
                  </p>

                  <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                    <Link
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--color-ink)] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_16px_40px_rgba(23,34,48,0.18)] transition hover:translate-y-[-1px]"
                      to="/auth"
                    >
                      Acessar plataforma
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <a
                      className="inline-flex items-center justify-center rounded-full border border-[var(--color-border-soft)] bg-white px-6 py-3.5 text-sm font-semibold text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)]"
                      href="#modulos"
                    >
                      Explorar módulos
                    </a>
                  </div>

                  <div className="mt-10 flex flex-wrap gap-3">
                    {['Social Media', 'Filmmaker', 'Híbrido'].map((label) => (
                      <span
                        key={label}
                        className="rounded-full border border-[var(--color-border-soft)] bg-white/88 px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] shadow-sm"
                      >
                        {label}
                      </span>
                    ))}
                  </div>

                  <div className="mt-10 grid gap-4 sm:grid-cols-3">
                    {stats.map((item, index) => (
                      <div
                        key={item.label}
                        className={`rounded-[1.7rem] border p-5 shadow-[0_18px_50px_rgba(23,34,48,0.05)] ${
                          index === 0
                            ? 'border-[var(--color-accent-border-soft)] bg-[var(--color-accent-soft)]/80'
                            : 'border-[var(--color-border-soft)] bg-white/88'
                        }`}
                      >
                        <p className="text-3xl font-semibold tracking-[-0.05em] text-[var(--color-ink)]">{item.value}</p>
                        <p className="mt-2 text-sm font-medium text-[var(--color-ink)]">{item.label}</p>
                        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{item.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="relative lg:pl-6">
                  <div className="absolute left-0 top-8 hidden h-44 w-44 rounded-full bg-[#ffb489]/35 blur-3xl lg:block" />
                  <div className="absolute right-2 top-0 hidden h-56 w-56 rounded-full bg-[#8ebeff]/30 blur-3xl lg:block" />

                  <div className="relative overflow-hidden rounded-[2.4rem] border border-white/70 bg-white/92 p-4 shadow-[0_30px_90px_rgba(23,34,48,0.12)]">
                    <div className="rounded-[2rem] border border-[var(--color-border-soft)] bg-[linear-gradient(180deg,#ffffff,#f4f8fd)] p-4">
                      <div className="flex items-center justify-between rounded-[1.4rem] border border-[var(--color-border-soft)] bg-white px-4 py-3 shadow-sm">
                        <div className="flex items-center gap-2">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#ff9e7a]" />
                          <span className="h-2.5 w-2.5 rounded-full bg-[#ffd49c]" />
                          <span className="h-2.5 w-2.5 rounded-full bg-[#b8d8ca]" />
                        </div>
                        <div className="rounded-full bg-[var(--color-surface-soft)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-muted)]">
                          workspace.crextio
                        </div>
                      </div>

                      <div className="mt-4 grid gap-4 xl:grid-cols-[220px_minmax(0,1fr)]">
                        <div className="rounded-[1.8rem] bg-[var(--color-ink)] p-5 text-white">
                          <div className="flex items-center gap-3">
                            <div className="rounded-2xl bg-white/10 p-3">
                              <LayoutGrid className="h-5 w-5" />
                            </div>
                            <div>
                              <p className="text-sm font-semibold">Workspace</p>
                              <p className="text-xs text-white/50">centro operacional</p>
                            </div>
                          </div>

                          <div className="mt-6 space-y-3">
                            {[
                              ['Clientes', '12'],
                              ['Campanhas', '03'],
                              ['Projetos', '07'],
                              ['Arquivos', '14'],
                            ].map(([label, value]) => (
                              <div
                                key={label}
                                className="flex items-center justify-between rounded-[1.2rem] border border-white/8 bg-white/6 px-4 py-3 text-sm"
                              >
                                <span className="text-white/72">{label}</span>
                                <span className="font-semibold text-white">{value}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-4">
                          <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                            <div className="flex items-start justify-between gap-4">
                              <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                                  Hoje no sistema
                                </p>
                                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
                                  Operação criativa em movimento
                                </h3>
                              </div>
                              <div className="rounded-[1.1rem] bg-[var(--color-accent-soft)] p-3 text-[var(--color-accent-strong)]">
                                <FolderOpenDot className="h-5 w-5" />
                              </div>
                            </div>

                            <div className="mt-6 grid gap-3 md:grid-cols-3">
                              {[
                                ['08', 'tarefas prioritárias'],
                                ['03', 'campanhas ativas'],
                                ['05', 'projetos em produção'],
                              ].map(([value, label]) => (
                                <div key={label} className="rounded-[1.3rem] bg-[var(--color-surface-soft)] px-4 py-4">
                                  <p className="text-2xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">{value}</p>
                                  <p className="mt-2 text-sm text-[var(--color-text-muted)]">{label}</p>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="grid gap-4 md:grid-cols-[1.05fr_0.95fr]">
                            <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-[var(--color-ink)]">Pipeline ativo</p>
                                <span className="rounded-full bg-[var(--color-accent-soft)] px-3 py-1 text-xs font-medium text-[var(--color-accent-strong)]">
                                  saudável
                                </span>
                              </div>
                              <div className="mt-4 space-y-3">
                                {[
                                  { icon: FolderKanban, label: 'Conteúdos em revisão' },
                                  { icon: Film, label: 'Projeto Aurora em produção' },
                                  { icon: Users, label: 'Cliente Atlas aprovado' },
                                ].map((item) => {
                                  const Icon = item.icon;

                                  return (
                                    <div key={item.label} className="flex items-center gap-3 rounded-[1.2rem] bg-[var(--color-surface-soft)] px-4 py-3 text-sm">
                                      <div className="rounded-xl bg-white p-2 text-[var(--color-ink)] shadow-sm">
                                        <Icon className="h-4 w-4" />
                                      </div>
                                      <span className="text-[var(--color-ink)]">{item.label}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-[var(--color-ink)]">Timeline</p>
                                <CalendarRange className="h-4 w-4 text-[var(--color-text-muted)]" />
                              </div>
                              <div className="mt-5 space-y-4">
                                {[
                                  ['Briefing validado', '09:00'],
                                  ['Captação confirmada', '13:30'],
                                  ['Revisão final', '17:00'],
                                ].map(([label, time], index) => (
                                  <div key={label} className="flex items-start gap-3">
                                    <div className="mt-1 h-2.5 w-2.5 rounded-full bg-[var(--color-accent-strong)]" />
                                    <div className="flex-1">
                                      <div className="flex items-center justify-between gap-3">
                                        <p className="text-sm font-medium text-[var(--color-ink)]">{label}</p>
                                        <span className="text-xs text-[var(--color-text-muted)]">{time}</span>
                                      </div>
                                      {index < 2 ? <div className="mt-3 h-px bg-[var(--color-border-soft)]" /> : null}
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="mt-5 rounded-[1.3rem] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] px-4 py-4">
                                <div className="flex items-center justify-between text-sm text-[var(--color-text-muted)]">
                                  <span>Ritmo operacional</span>
                                  <span className="font-semibold text-[var(--color-ink)]">78%</span>
                                </div>
                                <div className="mt-3 h-3 rounded-full bg-white">
                                  <div className="h-full w-[78%] rounded-full bg-[linear-gradient(90deg,#ff9e7a,#f5baa4)]" />
                                </div>
                                <div className="mt-4 flex items-center gap-2 text-sm text-[var(--color-success-ink)]">
                                  <ShieldCheck className="h-4 w-4" />
                                  Status saudável
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="absolute -left-4 top-14 hidden rounded-[1.6rem] border border-[var(--color-accent-border-soft)] bg-white/92 px-4 py-3 shadow-[0_18px_50px_rgba(23,34,48,0.08)] lg:block">
                    <div className="flex items-center gap-3">
                      <div className="rounded-2xl bg-[var(--color-accent-soft)] p-3 text-[var(--color-accent-strong)]">
                        <Workflow className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[var(--color-ink)]">Operação unificada</p>
                        <p className="text-xs text-[var(--color-text-muted)]">social, conteúdo e produção</p>
                      </div>
                    </div>
                  </div>

                  <div className="absolute -right-3 bottom-10 hidden rounded-[1.6rem] border border-[var(--color-border-soft)] bg-[var(--color-ink)] px-5 py-4 text-white shadow-[0_22px_60px_rgba(23,34,48,0.18)] lg:block">
                    <p className="text-xs uppercase tracking-[0.22em] text-white/48">visão diária</p>
                    <p className="mt-2 text-3xl font-semibold tracking-[-0.05em]">12 entregas</p>
                    <p className="mt-1 text-sm text-white/68">em andamento no workspace</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-24 sm:px-6" id="modos">
          <div className="mx-auto max-w-7xl">
            <SectionTitle
              description="Três modos. Uma lógica de uso."
              eyebrow="Modos de operação"
              title="A plataforma muda de contexto sem perder consistência."
            />

            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {modes.map((mode) => {
                const Icon = mode.icon;
                return (
                  <article
                    key={mode.title}
                    className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-[#223247] bg-[linear-gradient(180deg,#172230,#243547)] p-6 text-white shadow-[0_28px_80px_rgba(23,34,48,0.18)] transition hover:translate-y-[-4px]"
                  >
                    <div className="absolute inset-x-6 top-0 h-24 rounded-b-[2rem] bg-[radial-gradient(circle_at_top,rgba(149,178,208,0.22),transparent_72%)]" />
                    <div className="relative flex h-[17.5rem] overflow-hidden rounded-[1.8rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] p-5">
                      {mode.title === 'Social Media' ? (
                        <div className="flex h-full w-full flex-col gap-4">
                          <div className="flex items-center justify-between rounded-[1.2rem] border border-white/10 bg-white/8 px-4 py-3 shadow-sm">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">Calendário editorial</p>
                              <p className="mt-1 text-sm font-semibold text-white">Semana ativa</p>
                            </div>
                            <div className="rounded-xl bg-white/12 p-2 text-[#ffb397]">
                              <CalendarRange className="h-4 w-4" />
                            </div>
                          </div>
                          <div className="grid flex-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                            {['Seg', 'Qua', 'Sex'].map((day, index) => (
                              <div key={day} className="flex h-full flex-col rounded-[1.2rem] border border-white/10 bg-white/8 px-4 py-4 shadow-sm">
                                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">{day}</p>
                                <div className="mt-4 space-y-2">
                                  <div className="h-2 rounded-full bg-white/10">
                                    <div className={`h-full rounded-full ${index === 1 ? 'w-[84%] bg-[#95b2d0]' : 'w-[62%] bg-[#ffb397]'}`} />
                                  </div>
                                  <div className="h-2 rounded-full bg-white/10">
                                    <div className="h-full w-[48%] rounded-full bg-white/55" />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : mode.title === 'Filmmaker' ? (
                        <div className="flex h-full w-full flex-col gap-4">
                          <div className="flex items-center justify-between rounded-[1.2rem] border border-white/10 bg-black/18 px-4 py-3 text-white shadow-sm">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/48">Projeto Aurora</p>
                              <p className="mt-1 text-sm font-semibold">Produção em andamento</p>
                            </div>
                            <Clapperboard className="h-5 w-5 text-white/70" />
                          </div>
                          <div className="flex flex-1 flex-col gap-3">
                            {[
                              ['Pré-produção', '100%'],
                              ['Captação', '75%'],
                              ['Pós-produção', '40%'],
                            ].map(([label, value], index) => (
                              <div key={label} className="flex flex-1 flex-col justify-center rounded-[1.2rem] border border-white/10 bg-white/8 px-4 py-4 shadow-sm">
                                <div className="flex items-center justify-between text-sm">
                                  <span className="font-medium text-white">{label}</span>
                                  <span className="text-white/50">{value}</span>
                                </div>
                                <div className="mt-3 h-2 rounded-full bg-white/10">
                                  <div
                                    className={`h-full rounded-full ${index === 0 ? 'bg-[var(--color-success-ink)]' : index === 1 ? 'bg-[#2f7cf6]' : 'bg-[var(--color-accent)]'}`}
                                    style={{ width: value }}
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="grid h-full w-full gap-3 sm:grid-cols-2">
                          <div className="rounded-[1.2rem] border border-white/10 bg-white/8 px-4 py-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">Conteúdos</p>
                            <div className="mt-4 flex items-center gap-3">
                              <div className="rounded-xl bg-white/12 p-2 text-[#ffb397]">
                                <FolderKanban className="h-4 w-4" />
                              </div>
                              <div className="h-2 flex-1 rounded-full bg-white/10">
                                <div className="h-full w-[72%] rounded-full bg-[#ffb397]" />
                              </div>
                            </div>
                          </div>
                          <div className="rounded-[1.2rem] border border-white/10 bg-white/8 px-4 py-4 shadow-sm">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/50">Produção</p>
                            <div className="mt-4 flex items-center gap-3">
                              <div className="rounded-xl bg-white/12 p-2 text-[#95b2d0]">
                                <Film className="h-4 w-4" />
                              </div>
                              <div className="h-2 flex-1 rounded-full bg-white/10">
                                <div className="h-full w-[58%] rounded-full bg-[#95b2d0]" />
                              </div>
                            </div>
                          </div>
                          <div className="sm:col-span-2 flex flex-col justify-between rounded-[1.2rem] border border-white/10 bg-black/18 px-4 py-4 text-white shadow-sm">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-semibold">Operação híbrida</p>
                              <Workflow className="h-4 w-4 text-white/60" />
                            </div>
                            <p className="mt-3 text-xs leading-6 text-white/60">
                              Social, conteúdo e produção compartilhando prazo, dono e prioridade.
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="relative mt-6 flex flex-1 flex-col">
                      <div className="inline-flex rounded-[1.4rem] border border-white/10 bg-white/8 p-4 text-[#ffb397]">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="mt-6 text-2xl font-semibold tracking-[-0.04em]">{mode.title}</h3>
                      <p className="mt-3 text-sm leading-7 text-white/68">
                        {mode.description}
                      </p>
                      <div className="mt-auto flex flex-wrap gap-2 pt-5">
                        {(mode.title === 'Social Media'
                          ? ['editorial', 'conteúdo', 'aprovação']
                          : mode.title === 'Filmmaker'
                            ? ['produção', 'set', 'pós']
                            : ['social + vídeo', 'workspace único', 'menos ruído']
                        ).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-xs font-medium text-white/72"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="px-4 pb-24 sm:px-6" id="modulos">
          <div className="mx-auto max-w-7xl">
            <SectionTitle
              description="Em blocos menores, fica mais claro o que o sistema resolve."
              eyebrow="Workspace em prática"
              title="O sistema funciona em três frentes muito simples."
            />

            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              {[
                {
                  title: 'Entrada organizada',
                  description: 'Cliente, briefing e prazo entram juntos.',
                  icon: Users,
                  tone: 'bg-[var(--color-info-soft)] text-[var(--color-info-ink)]',
                  rows: ['cliente vinculado', 'briefing recebido', 'prazo definido'],
                },
                {
                  title: 'Execução contínua',
                  description: 'Agenda, tarefa e produção seguem na mesma tela.',
                  icon: CalendarRange,
                  tone: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]',
                  rows: ['agenda do dia', 'etapa atual', 'próxima ação'],
                },
                {
                  title: 'Entrega com contexto',
                  description: 'Arquivo, aprovação e status não se separam.',
                  icon: CheckCircle2,
                  tone: 'bg-[#eef8f3] text-[var(--color-success-ink)]',
                  rows: ['arquivo final', 'aprovação visível', 'entrega concluída'],
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <article
                    key={item.title}
                    className="rounded-[2rem] border border-[var(--color-border-soft)] bg-white p-6 shadow-[0_24px_70px_rgba(23,34,48,0.06)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)]">
                          como funciona
                        </p>
                        <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
                          {item.title}
                        </h3>
                      </div>
                      <div className={`rounded-[1.2rem] p-3 ${item.tone}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-7 text-[var(--color-text-muted)]">
                      {item.description}
                    </p>

                    <div className="mt-6 space-y-3 rounded-[1.6rem] bg-[var(--color-surface-soft)] p-4">
                      {item.rows.map((row) => (
                        <div key={row} className="flex items-center gap-3 rounded-[1.1rem] bg-white px-4 py-3 shadow-sm">
                          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-accent)]" />
                          <span className="text-sm font-medium text-[var(--color-ink)]">{row}</span>
                        </div>
                      ))}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
              <article className="overflow-hidden rounded-[2.4rem] border border-[var(--color-border-soft)] bg-[linear-gradient(180deg,#ffffff,#f3f8ff)] p-7 shadow-[0_24px_80px_rgba(23,34,48,0.06)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                      Workspace central
                    </p>
                    <h3 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-[var(--color-ink)]">
                      Tudo aparece na mesma leitura.
                    </h3>
                  </div>
                  <div className="rounded-[1.3rem] bg-[var(--color-ink)] p-3 text-white">
                    <LayoutGrid className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-7 grid gap-4 lg:grid-cols-[220px_minmax(0,1fr)]">
                  <div className="rounded-[1.8rem] bg-[var(--color-ink)] p-5 text-white shadow-[0_24px_60px_rgba(23,34,48,0.16)]">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/45">Módulos</p>
                    <div className="mt-5 space-y-3">
                      {['Clientes', 'Campanhas', 'Projetos', 'Arquivos'].map((label, index) => (
                        <div
                          key={label}
                          className="flex items-center justify-between rounded-[1.2rem] border border-white/8 bg-white/6 px-4 py-3 text-sm"
                        >
                          <span className="text-white/72">{label}</span>
                          <span className="font-semibold text-white">{['12', '03', '07', '14'][index]}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-semibold text-[var(--color-ink)]">Entrada, execução e aprovação</p>
                        <span className="rounded-full bg-[var(--color-surface-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-muted)]">
                          tempo real
                        </span>
                      </div>

                      <div className="mt-5 grid gap-4 md:grid-cols-3">
                        {[
                          ['Entrada', 'Briefing Atlas', '09:00'],
                          ['Execução', 'Projeto Aurora', 'captação'],
                          ['Aprovação', 'Assets Atlas', 'cliente'],
                        ].map(([title, lead, meta]) => (
                          <div key={title} className="rounded-[1.5rem] bg-[var(--color-surface-soft)] p-4">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                              {title}
                            </p>
                            <div className="mt-4 rounded-[1.2rem] bg-white px-4 py-4 shadow-sm">
                              <p className="text-sm font-semibold text-[var(--color-ink)]">{lead}</p>
                              <p className="mt-1 text-xs text-[var(--color-text-muted)]">{meta}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-[var(--color-ink)]">Arquivos com contexto</p>
                          <FolderOpenDot className="h-5 w-5 text-[var(--color-info-ink)]" />
                        </div>
                        <div className="mt-4 space-y-3">
                          {['Briefing master', 'Roteiro final', 'Assets aprovados'].map((title) => (
                            <div key={title} className="rounded-[1.2rem] bg-[var(--color-surface-soft)] px-4 py-3 text-sm text-[var(--color-ink)]">
                              {title}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-[var(--color-ink)]">Agenda do dia</p>
                          <CalendarRange className="h-5 w-5 text-[var(--color-text-muted)]" />
                        </div>
                        <div className="mt-4 space-y-3">
                          {[
                            ['09:00', 'Briefing Atlas'],
                            ['13:30', 'Captação Aurora'],
                            ['17:00', 'Revisão Motion'],
                          ].map(([time, title]) => (
                            <div key={title} className="flex items-center gap-3 rounded-[1.2rem] bg-[var(--color-surface-soft)] px-4 py-3">
                              <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[var(--color-ink)] shadow-sm">
                                {time}
                              </span>
                              <span className="text-sm font-medium text-[var(--color-ink)]">{title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <div className="grid gap-6">
                <article className="rounded-[2.4rem] border border-[#223247] bg-[linear-gradient(180deg,#172230,#243547)] p-7 text-white shadow-[0_28px_80px_rgba(23,34,48,0.18)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/45">Hoje no sistema</p>
                      <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em]">
                        O time entende o dia antes de começar.
                      </h3>
                    </div>
                    <div className="rounded-[1.2rem] bg-white/8 p-3 text-[#ffb397]">
                      <Users className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {[
                      ['12', 'entregas'],
                      ['04', 'aprovações'],
                      ['78%', 'ritmo'],
                      ['03', 'projetos'],
                    ].map(([value, label]) => (
                      <div key={label} className="rounded-[1.4rem] border border-white/8 bg-white/6 px-4 py-4">
                        <p className="text-2xl font-semibold tracking-[-0.05em]">{value}</p>
                        <p className="mt-2 text-sm text-white/62">{label}</p>
                      </div>
                    ))}
                  </div>
                </article>

                <article className="rounded-[2.4rem] border border-[var(--color-border-soft)] bg-[linear-gradient(135deg,#f7efe8,#edf4fb)] p-7 shadow-[0_24px_80px_rgba(23,34,48,0.05)]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">Módulos conectados</p>
                      <h3 className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">
                        Cliente, agenda e produção conversam entre si.
                      </h3>
                    </div>
                    <div className="rounded-[1.2rem] bg-white/82 p-3 text-[var(--color-accent-strong)] shadow-sm">
                      <Workflow className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {[
                      ['Cliente Atlas', 'assets finais pendentes'],
                      ['Aurora', 'captação às 13:30'],
                      ['Motion', 'revisão final hoje'],
                      ['Publicação', 'pronta após aprovação'],
                    ].map(([title, status]) => (
                      <div key={title} className="rounded-[1.3rem] bg-white/84 px-4 py-4 shadow-sm">
                        <p className="text-sm font-semibold text-[var(--color-ink)]">{title}</p>
                        <p className="mt-1 text-xs text-[var(--color-text-muted)]">{status}</p>
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 pb-24 sm:px-6" id="fluxo">
          <div className="mx-auto max-w-7xl">
            <SectionTitle
              description="O que continua visível durante o trabalho."
              eyebrow="Fluxo operacional"
              title="O sistema deixa claro o próximo passo."
            />

            <div className="mt-12 grid gap-6 lg:grid-cols-[0.46fr_0.54fr]">
              <article className="rounded-[2.4rem] border border-[var(--color-border-soft)] bg-[linear-gradient(180deg,#172230,#243547)] p-7 text-white shadow-[0_28px_90px_rgba(23,34,48,0.18)]">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/58">
                  <Workflow className="h-3.5 w-3.5 text-[#95b2d0]" />
                  fluxo vivo
                </div>
                <h2 className="mt-5 max-w-sm text-3xl font-semibold tracking-[-0.05em]">
                  Entrada, execução e entrega na mesma linha.
                </h2>

                <div className="mt-8 space-y-3">
                  {flow.map((item, index) => (
                    <div key={item} className="rounded-[1.5rem] border border-white/8 bg-white/6 px-5 py-4">
                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
                          0{index + 1}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white/88">
                            {index === 0 ? 'Entrada' : index === 1 ? 'Execução' : 'Entrega'}
                          </p>
                          <p className="mt-1 text-sm leading-6 text-white/62">{item}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              <article className="rounded-[2.4rem] border border-[var(--color-border-soft)] bg-white p-7 shadow-[0_24px_80px_rgba(23,34,48,0.06)]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">
                      O que fica visível
                    </p>
                    <h3 className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-[var(--color-ink)]">
                      Menos dúvida durante a execução.
                    </h3>
                  </div>
                  <div className="rounded-[1.2rem] bg-[var(--color-surface-soft)] p-3 text-[var(--color-ink)]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                </div>

                <div className="mt-8 grid gap-3 sm:grid-cols-2">
                  {[
                    ['Próxima ação', 'o que fazer agora'],
                    ['Responsável', 'quem está com o item'],
                    ['Prazo', 'quando precisa sair'],
                    ['Status', 'em que etapa está'],
                  ].map(([title, subtitle]) => (
                    <div key={title} className="rounded-[1.4rem] bg-[var(--color-surface-soft)] px-4 py-4">
                      <p className="text-sm font-semibold text-[var(--color-ink)]">{title}</p>
                      <p className="mt-2 text-xs leading-6 text-[var(--color-text-muted)]">{subtitle}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rounded-[1.6rem] border border-[var(--color-border-soft)] bg-[linear-gradient(135deg,#f7efe8,#edf4fb)] px-5 py-4">
                  <p className="text-sm font-semibold text-[var(--color-ink)]">Tudo no mesmo contexto</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
                    O time não precisa alternar entre briefing, agenda, produção e aprovação para entender o que vem depois.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className="px-4 pb-24 sm:px-6">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.8rem] border border-[var(--color-border-soft)] text-white shadow-[0_35px_120px_rgba(23,34,48,0.2)]">
            <div className="absolute inset-0">
              <Grainient
                blendAngle={6}
                className="h-full w-full"
                color1="#ffbaa3"
                color2="#9c9c9c"
                color3="#95b2d0"
                contrast={1.28}
                grainAmount={0.05}
                grainAnimated={false}
                timeSpeed={0.2}
                warpAmplitude={42}
                warpFrequency={4.2}
                warpSpeed={1.35}
                zoom={0.96}
              />
            </div>
            <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(23,34,48,0.76),rgba(36,53,71,0.7))]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,186,163,0.2),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(149,178,208,0.18),transparent_34%)]" />

            <div className="relative px-8 py-10 sm:px-10 sm:py-12">
              <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.22em] text-white/48">Pronto para usar</p>
                  <h2 className="mt-4 max-w-3xl text-4xl font-semibold tracking-[-0.05em]">
                    Menos texto vendendo promessa. Mais interface mostrando valor.
                  </h2>
                  <p className="mt-4 max-w-2xl text-base leading-8 text-white/68">
                    A landing agora puxa o olhar para o produto, reduz atrito de leitura e deixa a proposta muito mais fácil de entender.
                  </p>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[var(--color-ink)] transition hover:translate-y-[-1px]"
                    to="/auth"
                  >
                    Ir para login
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    className="inline-flex items-center justify-center rounded-full border border-white/18 px-6 py-3.5 text-sm font-semibold text-white/82 transition hover:bg-white/8"
                    href="#modos"
                  >
                    Rever seções
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--color-border-soft)] px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-[var(--color-text-muted)] md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 grid-cols-2 gap-1 rounded-2xl bg-[var(--color-ink)] p-2">
              <span className="rounded-full bg-white" />
              <span className="rounded-full bg-[var(--color-accent)]" />
              <span className="rounded-full bg-[var(--color-info-border)]" />
              <span className="rounded-full bg-white/70" />
            </div>
            <span>Crextio. Operação criativa em um só lugar.</span>
          </div>
          <div className="flex items-center gap-6">
            <a className="transition hover:text-[var(--color-ink)]" href="#como-funciona">
              Como funciona
            </a>
            <a className="transition hover:text-[var(--color-ink)]" href="#modulos">
              Workspace
            </a>
            <Link className="transition hover:text-[var(--color-ink)]" to="/auth">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
