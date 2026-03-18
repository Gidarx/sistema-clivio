import {
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  Film,
  FolderKanban,
  FolderOpenDot,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  Users,
  Workflow,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Grainient from '../ui/Grainient';

export function LandingHeroAlt() {
  return (
    <section className="relative overflow-hidden px-4 pb-24 pt-28 sm:px-6 sm:pt-32">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,158,122,0.22),transparent_28%),radial-gradient(circle_at_top_right,rgba(94,156,255,0.18),transparent_24%),linear-gradient(180deg,#f8fbff_0%,#eef4fa_100%)]" />
      <div className="absolute inset-0">
        <Grainient
          blendAngle={0}
          blendSoftness={0.05}
          centerX={0}
          centerY={0}
          className="h-full w-full opacity-100"
          color1="#ffbaa3"
          color2="#9c9c9c"
          color3="#95b2d0"
          colorBalance={0}
          contrast={1.5}
          gamma={1}
          grainAmount={0.08}
          grainAnimated={false}
          grainScale={1.5}
          noiseScale={2}
          rotationAmount={500}
          saturation={1}
          timeSpeed={0.24}
          warpAmplitude={50}
          warpFrequency={5}
          warpSpeed={1.55}
          warpStrength={1}
          zoom={0.9}
        />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(248,251,255,0.12),rgba(238,244,250,0.22))]" />

      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[3rem] border border-white/60 bg-white/42 p-6 shadow-[0_35px_120px_rgba(23,34,48,0.12)] backdrop-blur-[8px] sm:p-8 lg:p-10">
        <div className="absolute left-[-5rem] top-[-4rem] h-48 w-48 rounded-full bg-[#ffb489]/22 blur-3xl" />
        <div className="absolute right-[-5rem] top-[-3rem] h-56 w-56 rounded-full bg-[#8ebeff]/20 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-soft)] bg-white/90 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-text-muted)] shadow-sm">
            <Sparkles className="h-4 w-4 text-[var(--color-accent-strong)]" />
            Operações criativas
          </span>

          <div className="flex flex-wrap gap-2">
            {['Social Media', 'Filmmaker', 'Híbrido'].map((label) => (
              <span
                key={label}
                className="rounded-full border border-[var(--color-border-soft)] bg-white/88 px-4 py-2 text-sm font-medium text-[var(--color-text-muted)] shadow-sm"
              >
                {label}
              </span>
            ))}
          </div>
        </div>

        <div className="relative mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-end">
          <div className="max-w-4xl">
            <h1 className="text-5xl font-semibold tracking-[-0.07em] text-[var(--color-ink)] sm:text-6xl xl:text-7xl">
              Centralize a operação criativa
                    <span className="block bg-[linear-gradient(90deg,#6c7f97_0%,#8ba4c7_52%,#b58d83_100%)] bg-clip-text text-transparent">
                      sem quebrar o fluxo do time
                    </span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--color-text-muted)]">
              Clientes, conteúdo, produção e calendário em uma leitura só.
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
          </div>

          <div className="rounded-[2rem] border border-[var(--color-border-soft)] bg-[linear-gradient(180deg,rgba(255,255,255,0.94),rgba(247,250,255,0.9))] p-5 shadow-[0_18px_50px_rgba(23,34,48,0.08)]">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">Hoje no sistema</p>
            <p className="mt-3 text-3xl font-semibold tracking-[-0.05em] text-[var(--color-ink)]">12 entregas</p>
            <p className="mt-2 text-sm leading-7 text-[var(--color-text-muted)]">prioridade, contexto e responsável visíveis.</p>
            <div className="mt-5 rounded-[1.4rem] bg-[var(--color-surface-soft)] px-4 py-4">
              <div className="flex items-center justify-between text-sm text-[var(--color-text-muted)]">
                <span>Ritmo operacional</span>
                <span className="font-semibold text-[var(--color-ink)]">78%</span>
              </div>
              <div className="mt-3 h-3 rounded-full bg-white">
                <div className="h-full w-[78%] rounded-full bg-[linear-gradient(90deg,#ff9e7a,#8ebeff)]" />
              </div>
            </div>
          </div>
        </div>

        <div className="relative mt-10 overflow-hidden rounded-[2.4rem] border border-white/75 bg-white/88 p-4 shadow-[0_28px_90px_rgba(23,34,48,0.1)] lg:p-5">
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

            <div className="mt-4 grid gap-4 xl:grid-cols-[0.9fr_1.1fr_0.95fr]">
              <div className="space-y-4">
                <div className="rounded-[1.8rem] bg-[var(--color-ink)] p-5 text-white">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-white/10 p-3"><LayoutGrid className="h-5 w-5" /></div>
                    <div>
                      <p className="text-sm font-semibold">Workspace</p>
                      <p className="text-xs text-white/50">visão operacional</p>
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    {['Clientes', 'Campanhas', 'Projetos'].map((label, index) => (
                      <div key={label} className="flex items-center justify-between rounded-[1.2rem] border border-white/8 bg-white/6 px-4 py-3 text-sm">
                        <span className="text-white/72">{label}</span>
                        <span className="font-semibold text-white">{['12', '03', '07'][index]}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[var(--color-ink)]">Entrada de demanda</p>
                    <Users className="h-4 w-4 text-[var(--color-text-muted)]" />
                  </div>
                  <div className="mt-4 space-y-3">
                    {['Cliente Atlas aprovado', 'Briefing Aurora recebido', 'Nova campanha em triagem'].map((label) => (
                      <div key={label} className="rounded-[1.2rem] bg-[var(--color-surface-soft)] px-4 py-3 text-sm text-[var(--color-ink)]">{label}</div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--color-text-muted)]">Command canvas</p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">O produto inteiro em uma leitura só</h3>
                  </div>
                  <div className="rounded-[1.1rem] bg-[var(--color-accent-soft)] p-3 text-[var(--color-accent-strong)]"><Workflow className="h-5 w-5" /></div>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  {[['08', 'tarefas'], ['03', 'campanhas'], ['05', 'projetos']].map(([value, label]) => (
                    <div key={label} className="rounded-[1.3rem] bg-[var(--color-surface-soft)] px-4 py-4">
                      <p className="text-2xl font-semibold tracking-[-0.04em] text-[var(--color-ink)]">{value}</p>
                      <p className="mt-2 text-sm text-[var(--color-text-muted)]">{label}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  <div className="rounded-[1.5rem] bg-[var(--color-surface-soft)] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[var(--color-ink)]">Pipeline ativo</p>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[var(--color-success-ink)]">saudável</span>
                    </div>
                    <div className="mt-4 space-y-3">
                      {[{ icon: FolderKanban, label: 'Conteúdos em revisão' }, { icon: Film, label: 'Projeto Aurora em produção' }].map((item) => {
                        const Icon = item.icon;
                        return (
                          <div key={item.label} className="flex items-center gap-3 rounded-[1.1rem] bg-white px-4 py-3 text-sm shadow-sm">
                            <div className="rounded-xl bg-[var(--color-surface-soft)] p-2 text-[var(--color-ink)]"><Icon className="h-4 w-4" /></div>
                            <span className="text-[var(--color-ink)]">{item.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-[1.5rem] bg-[var(--color-surface-soft)] p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-[var(--color-ink)]">Calendário</p>
                      <CalendarRange className="h-4 w-4 text-[var(--color-text-muted)]" />
                    </div>
                    <div className="mt-4 space-y-3">
                      {['09:00 Briefing validado', '13:30 Captação confirmada', '17:00 Revisão final'].map((label) => (
                        <div key={label} className="rounded-[1.1rem] bg-white px-4 py-3 text-sm text-[var(--color-ink)] shadow-sm">{label}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-[1.8rem] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm">
                  <p className="text-sm font-semibold text-[var(--color-ink)]">Arquivos recentes</p>
                  <div className="mt-4 space-y-3">
                    {['Briefing master', 'Roteiro versão final', 'Assets aprovados'].map((label) => (
                      <div key={label} className="flex items-center justify-between rounded-[1.2rem] bg-[var(--color-surface-soft)] px-4 py-3 text-sm">
                        <span className="text-[var(--color-ink)]">{label}</span>
                        <CheckCircle2 className="h-4 w-4 text-[var(--color-success-ink)]" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-[1.8rem] border border-[var(--color-accent-border-soft)] bg-[var(--color-accent-soft)]/75 p-5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-white p-3 text-[var(--color-accent-strong)]"><FolderOpenDot className="h-5 w-5" /></div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-ink)]">Operação unificada</p>
                      <p className="text-xs text-[var(--color-text-muted)]">social + conteúdo + produção</p>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center gap-2 text-sm text-[var(--color-success-ink)]">
                    <ShieldCheck className="h-4 w-4" />
                    Uma leitura só para entrada, execução e entrega
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
