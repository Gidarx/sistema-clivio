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
import { BrandLogo } from '../ui/BrandLogo';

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
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-[-0.07em] text-[var(--color-ink)] xl:text-7xl">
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

        <div className="relative mt-10 overflow-hidden rounded-[2rem] border border-white/75 bg-white p-2 shadow-[0_28px_90px_rgba(23,34,48,0.1)]">
          <div className="flex h-[550px] w-full flex-col overflow-hidden rounded-[1.5rem] border border-[var(--color-border-soft)] bg-[var(--color-surface)] shadow-inner">
            {/* Fake browser bar */}
            <div className="flex h-12 w-full shrink-0 items-center justify-between border-b border-[var(--color-border-soft)] bg-white px-4">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full bg-[#ff5f56] border border-[#ff5f56]/50" />
                <span className="h-3 w-3 rounded-full bg-[#ffbd2e] border border-[#ffbd2e]/50" />
                <span className="h-3 w-3 rounded-full bg-[#27c93f] border border-[#27c93f]/50" />
              </div>
              <div className="flex w-full sm:w-[280px] md:w-[350px] max-w-[60%] truncate items-center justify-center rounded-full border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] px-3 py-1.5 text-[11px] font-semibold text-[var(--color-text-muted)] shadow-sm">
                <ShieldCheck className="mr-1.5 h-3.5 w-3.5 text-[var(--color-success-ink)]" /> workspace.clivio.com
              </div>
              <div className="flex items-center gap-2">
                <div className="h-6 w-6 rounded-full bg-[linear-gradient(45deg,#172230,#43649b)] p-[1px] shadow-sm">
                  <div className="h-full w-full rounded-full border-2 border-white" />
                </div>
              </div>
            </div>

            {/* App Body */}
            <div className="flex flex-1 overflow-hidden">
              {/* Sidebar */}
              <div className="hidden w-[220px] shrink-0 border-r border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4 md:flex flex-col gap-6">
                <div className="flex items-center gap-3">
                  <BrandLogo
                    label="Clivio Studio"
                    iconClassName="h-8 w-8 rounded-lg gap-[3px] p-1.5 shadow-md"
                    labelClassName="text-sm font-bold tracking-tight text-[var(--color-ink)]"
                  />
                </div>
                
                <div className="space-y-1">
                  <div className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--color-text-muted)]">Visão Operacional</div>
                  <div className="flex cursor-pointer items-center gap-2.5 rounded-[10px] bg-[var(--color-ink)] px-3 py-2 text-xs font-semibold text-white shadow-md transition-transform hover:scale-[0.98]">
                    <LayoutGrid className="h-4 w-4" /> Command Canvas
                  </div>
                  <div className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-white hover:shadow-sm">
                    <CheckCircle2 className="h-4 w-4 text-[var(--color-text-muted)]" /> Minhas Tarefas
                  </div>
                  <div className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-medium text-[var(--color-ink)] transition-colors hover:bg-white hover:shadow-sm">
                    <Users className="h-4 w-4 text-[var(--color-text-muted)]" /> Equipe (3)
                  </div>
                </div>

                <div className="mt-auto space-y-1">
                  <div className="flex items-center gap-2 rounded-[10px] bg-white px-3 py-2.5 text-xs text-[var(--color-success-ink)] border border-[var(--color-success-border)] shadow-sm">
                     <div className="h-2 w-2 rounded-full bg-[var(--color-success-ink)] animate-pulse" />
                     <span className="font-semibold">Operação Online</span>
                  </div>
                </div>
              </div>

              {/* Main Content Pane */}
              <div className="flex-1 bg-white p-6 lg:p-8 overflow-y-auto">
                {/* Header */}
                <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">Command Canvas</h2>
                    <p className="mt-1 text-sm font-medium text-[var(--color-text-muted)]">O produto inteiro em uma visualização clara.</p>
                  </div>
                  <div className="flex gap-2">
                    <span className="flex cursor-pointer items-center gap-2 rounded-full border border-[var(--color-border-soft)] bg-white px-4 py-1.5 text-xs font-semibold text-[var(--color-ink)] shadow-sm hover:bg-[var(--color-surface-soft)]">
                      <Workflow className="h-3.5 w-3.5" /> Filtrar pipeline
                    </span>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="mb-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[{v: '12', l: 'Tarefas Atendidas', c: 'bg-[var(--color-info-soft)] text-[var(--color-info-ink)] border-[var(--color-info-border)]/50'},
                    {v: '03', l: 'Campanhas em aprovação', c: 'bg-[#ff9e7a]/20 text-[#cc5c33] border-[#ff9e7a]/40'},
                    {v: '05', l: 'Projetos em andamento', c: 'bg-white text-[var(--color-ink)] border-[var(--color-border-soft)] shadow-sm'}].map((s, i) => (
                    <div key={i} className={`rounded-2xl border p-5 ${s.c}`}>
                      <div className="text-3xl font-black tracking-tight">{s.v}</div>
                      <div className="mt-1 text-xs font-bold uppercase tracking-wide opacity-80">{s.l}</div>
                    </div>
                  ))}
                </div>

                {/* Bento Board */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Active Pipeline */}
                  <div className="rounded-[1.5rem] border border-[var(--color-border-soft)] bg-white shadow-sm flex flex-col">
                    <div className="border-b border-[var(--color-border-soft)] px-5 py-4">
                      <h3 className="text-[13px] font-bold text-[var(--color-ink)] flex items-center gap-2"><div className="h-2 w-2 rounded-sm bg-[#ffbd2e]" /> Pipeline Ativo</h3>
                    </div>
                    <div className="p-4 space-y-3 flex-1 bg-[var(--color-surface)]">
                      {/* Card 1 */}
                      <div className="group cursor-pointer rounded-xl border border-[var(--color-border-soft)] bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[var(--color-info-border)] hover:shadow-md">
                        <div className="mb-3 flex items-start justify-between">
                          <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--color-ink)]">
                            <FolderKanban className="h-4 w-4 text-[var(--color-info-ink)]" /> Revisão de Conteúdos
                          </div>
                          <span className="rounded bg-[var(--color-info-soft)] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[var(--color-info-ink)]">Social</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-[11px] font-medium text-[var(--color-text-muted)]">Cliente: Atlas / 12 Criativos</div>
                          <div className="flex items-center -space-x-1">
                             <div className="h-5 w-5 rounded-full border-2 border-white bg-slate-300 shadow-sm" />
                             <div className="h-5 w-5 rounded-full border-2 border-white bg-slate-400 shadow-sm" />
                          </div>
                        </div>
                      </div>
                      
                      {/* Card 2 */}
                      <div className="group cursor-pointer rounded-xl border border-[var(--color-border-soft)] bg-white p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#ff9e7a] hover:shadow-md">
                        <div className="mb-3 flex items-start justify-between">
                          <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--color-ink)]">
                            <Film className="h-4 w-4 text-[#ff9e7a]" /> Projeto Aurora - Off
                          </div>
                          <span className="rounded bg-[#ff9e7a]/20 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#cc5c33]">Filmmaker</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-[11px] font-medium text-[var(--color-text-muted)]">Status: Edição Master</div>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[var(--color-surface-soft)]">
                             <div className="h-full w-[60%] bg-[#ff9e7a] rounded-full" />
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>

                  <div className="flex flex-col gap-6">
                    {/* Calendar */}
                    <div className="rounded-[1.5rem] border border-[var(--color-border-soft)] bg-white shadow-sm flex flex-col">
                      <div className="border-b border-[var(--color-border-soft)] px-5 py-4 flex justify-between items-center">
                        <h3 className="text-[13px] font-bold text-[var(--color-ink)] flex items-center gap-2"><div className="h-2 w-2 rounded-sm bg-[#95b2d0]" /> Tracking de Hoje</h3>
                        <CalendarRange className="h-4 w-4 text-[var(--color-text-muted)]" />
                      </div>
                      <div className="p-4 space-y-2 flex-1">
                        {[{t: '09:00', l: 'Briefing validado', d: true}, {t: '13:30', l: 'Captação confirmada', d: false}, {t: '17:00', l: 'Revisão final', d: false}].map((e, i) => (
                          <div key={i} className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-[12px] font-semibold border ${e.d ? 'bg-white border-[var(--color-border-soft)] shadow-sm' : 'bg-[var(--color-surface)] border-transparent text-[var(--color-text-muted)]'}`}>
                            <span className="w-10 opacity-70">{e.t}</span>
                            <span className={`flex-1 ${e.d ? 'text-[var(--color-ink)]' : 'text-[var(--color-text-muted)]'}`}>{e.l}</span>
                            <CheckCircle2 className={`h-4 w-4 ${e.d ? 'text-[var(--color-success-ink)]' : 'opacity-20'}`} />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Quick action / Entry */}
                    <div className="rounded-[1.5rem] border border-[var(--color-border-soft)] bg-[linear-gradient(145deg,#172230,#0f1621)] p-5 shadow-lg relative overflow-hidden group hover:shadow-xl transition-shadow cursor-pointer">
                      <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-[var(--color-accent)]/30 blur-2xl transition-all group-hover:bg-[var(--color-accent)]/50" />
                      <div className="relative text-white z-10 flex justify-between items-center">
                        <div>
                           <h3 className="text-[14px] font-bold mb-1">Entrada Automatizada</h3>
                           <p className="text-[11px] font-medium text-white/50">Demandas pelo formulário</p>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-white/10 flex justify-center items-center backdrop-blur-md">
                           <ArrowRight className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    </div>
                    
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
