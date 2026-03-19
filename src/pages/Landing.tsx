import {
  ArrowRight,
  CalendarRange,
  CheckCircle2,
  Clapperboard,
  Film,
  FolderKanban,
  LayoutGrid,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Workflow,
  Zap,
  ChevronRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingHeroAlt } from '../components/layout/LandingHeroAlt';
import { BrandLogo } from '../components/ui/BrandLogo';
import Grainient from '../components/ui/Grainient';

export default function Landing() {
  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-ink)] selection:bg-[var(--color-accent)] selection:text-white font-sans overflow-x-hidden">
      
      {/* Background Ornaments Global */}
      <div className="fixed inset-0 pointer-events-none z-[-1] flex justify-center">
        <div className="absolute top-[20%] right-[-10%] w-[40%] h-[40%] bg-[radial-gradient(circle,rgba(67,100,155,0.05)_0%,transparent_60%)] blur-3xl rounded-full" />
      </div>

      {/* --- HEADER --- */}
      <div className="fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-6">
        <header className="relative mx-auto max-w-7xl overflow-hidden rounded-[1.9rem] border border-white/65 bg-[linear-gradient(180deg,rgba(255,255,255,0.9),rgba(245,249,255,0.78))] shadow-[0_26px_80px_rgba(23,34,48,0.12)] backdrop-blur-2xl transition-all">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_left_top,rgba(255,186,163,0.2),transparent_24%),radial-gradient(circle_at_right_top,rgba(149,178,208,0.18),transparent_26%)]" />
          <div className="relative flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-8">
              <Link className="group flex min-w-0 items-center gap-3 rounded-[1.25rem] pr-2 transition" to="/">
                <BrandLogo iconClassName="transition group-hover:translate-y-[-1px]" />
              </Link>
              
              <nav className="hidden md:flex items-center gap-6 text-[14px] font-medium text-[var(--header-item-text)]">
                <a href="#solucao" className="hover:text-[var(--color-ink)] transition-colors">Produto</a>
                <a href="#modos" className="hover:text-[var(--color-ink)] transition-colors">Soluções</a>
                <Link to="/auth" className="hover:text-[var(--color-ink)] transition-colors">Preços</Link>
              </nav>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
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
        {/* --- ORIGINAL HERO SECTION --- */}
        <LandingHeroAlt />

        {/* --- SOCIAL PROOF --- */}
        <section className="py-10 border-y border-[var(--color-border-soft)] bg-white/50 backdrop-blur-sm">
          <div className="max-w-[1280px] mx-auto px-6 flex flex-col items-center">
            <p className="text-sm font-medium text-[var(--color-text-muted)] mb-6 text-center">Nascido para agências, estúdios de vídeo e criadores independentes.</p>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60 grayscale filter">
              {/* Logos placeholders */}
              <div className="text-xl font-bold tracking-tighter">STUDIO<span className="font-light">MAX</span></div>
              <div className="text-xl font-bold tracking-tighter flex items-center gap-1"><Zap className="w-5 h-5"/> VORTEX</div>
              <div className="text-xl font-bold tracking-tighter uppercase font-serif italic">Nomad Films</div>
              <div className="text-xl font-bold tracking-widest">CREATIVE<span className="text-black">.CO</span></div>
              <div className="text-xl font-bold tracking-tighter font-serif">LUMIÈRE</div>
            </div>
          </div>
        </section>

        {/* --- PROBLEM VS SOLUTION (Bento Box) --- */}
        <section id="solucao" className="py-24 md:py-32 px-6 max-w-[1280px] mx-auto">
          <div className="text-center max-w-[800px] mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[var(--color-border-soft)] bg-white/60 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-text-muted)] mb-6 shadow-sm">
              <LayoutGrid className="w-3.5 h-3.5 text-[var(--color-info-ink)]" />
              <span>Workspace em Prática</span>
            </div>
            <h2 className="text-[2.5rem] md:text-[3.5rem] leading-[1.1] font-semibold tracking-[-0.04em] mb-6">
              Chega de perder o controle nas abas do navegador.
            </h2>
            <p className="text-lg md:text-xl text-[var(--color-text-muted)]">
              Você não precisa de 5 ferramentas diferentes para rodar uma agência ou produtora. O Clivio unifica tudo em um design que seu time realmente vai querer usar.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Bento 1: Clientes */}
            <div className="md:col-span-2 rounded-[2.5rem] bg-white border border-[var(--color-border-soft)] p-8 md:p-12 shadow-sm hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-[50%] h-[100%] bg-gradient-to-l from-[var(--color-surface-soft)] to-transparent pointer-events-none" />
              <div className="relative z-10 w-full md:w-[60%]">
                <div className="w-12 h-12 rounded-2xl bg-[var(--color-info-soft)] flex items-center justify-center text-[var(--color-info-ink)] mb-6 border border-[var(--color-info-border)]/30">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-2xl md:text-3xl font-semibold mb-4 tracking-tight">CRM & Briefings integrados</h3>
                <p className="text-[var(--color-text-muted)] text-lg leading-relaxed mb-8">
                  Cada cliente tem seu espaço. Briefings, dados de faturamento, históricos de campanhas e aprovações ficam atrelados ao cliente. Nunca mais procure informações soltas.
                </p>
                <div className="flex gap-2 flex-wrap">
                  {['Gestão de Clientes', 'Briefings', 'Aprovações'].map(t => (
                     <span key={t} className="px-3 py-1.5 rounded-full bg-[var(--color-surface)] border border-[var(--color-border-soft)] text-xs font-semibold text-[var(--color-ink)]">{t}</span>
                  ))}
                </div>
              </div>
              {/* Graphic portion */}
              <div className="hidden md:block absolute right-[-5%] top-1/2 -translate-y-1/2 w-[45%] h-[80%] bg-white rounded-l-[2.5rem] border border-[var(--color-border-soft)] shadow-[0_20px_60px_rgba(23,34,48,0.12)] p-6 transition-transform duration-500 group-hover:-translate-x-4">
                 <div className="h-4 w-28 bg-[var(--color-surface-soft)] rounded-md mb-6" />
                 <div className="space-y-4">
                   {[1,2,3].map(i => (
                     <div key={i} className="flex items-center gap-4 p-3.5 rounded-2xl border border-[var(--color-border-soft)] bg-[var(--color-surface)]">
                       <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center border border-[var(--color-border-soft)]">
                         <span className="w-4 h-4 rounded-full bg-[var(--color-accent)]" />
                       </div>
                       <div className="flex-1">
                         <div className="h-3.5 w-[60%] bg-[var(--color-ink)]/15 rounded-md mb-2" />
                         <div className="h-2.5 w-[40%] bg-[var(--color-ink)]/10 rounded-md" />
                       </div>
                     </div>
                   ))}
                 </div>
              </div>
            </div>

            {/* Bento 2: Arquivos */}
            <div className="rounded-[2.5rem] bg-[linear-gradient(145deg,#172230,#0f1621)] text-white p-8 md:p-10 shadow-[0_20px_50px_rgba(23,34,48,0.3)] relative overflow-hidden group">
              <div className="absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_at_top,rgba(149,178,208,0.2),transparent_70%)] pointer-events-none" />
              <div className="relative z-10 h-full flex flex-col">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white mb-6 border border-white/20 backdrop-blur-md">
                  <FolderKanban className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-semibold mb-3 tracking-tight">Gestão de Arquivos</h3>
                <p className="text-white/60 leading-relaxed mb-auto">
                  Entregáveis, status e arquivos andam juntos. O time encontra os assets aprovados com um clique.
                </p>
                <div className="mt-8 bg-black/40 border border-white/10 rounded-2xl p-4 shadow-inner">
                  <div className="flex items-center gap-3 text-sm font-medium mb-3">
                    <CheckCircle2 className="w-4 h-4 text-[#27c93f]" /> Arquivo Final.mp4
                  </div>
                  <div className="flex items-center gap-3 text-sm font-medium opacity-70">
                    <CheckCircle2 className="w-4 h-4 text-[#27c93f]" /> Logo_Vetor.ai
                  </div>
                </div>
              </div>
            </div>

            {/* Bento 3: Calendário e Timeline */}
            <div className="md:col-span-3 rounded-[2.5rem] bg-white border border-[var(--color-border-soft)] p-8 md:p-12 shadow-sm relative overflow-hidden group">
              <div className="absolute bottom-0 right-0 w-[50%] h-[100%] bg-gradient-to-t from-[var(--color-surface-soft)]/60 to-transparent pointer-events-none" />
              
              <div className="grid md:grid-cols-2 gap-12 items-center relative z-10">
                <div>
                   <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-soft)] flex items-center justify-center text-[var(--color-accent-strong)] mb-6 border border-[var(--color-accent-border)]/30">
                    <CalendarRange className="w-6 h-6" />
                  </div>
                  <h3 className="text-3xl md:text-4xl font-semibold mb-4 tracking-tight">Timeline & Calendário</h3>
                  <p className="text-[var(--color-text-muted)] text-lg leading-relaxed mb-8">
                    Tenha visibilidade total. Saiba exatamente o que deve ser gravado hoje, o que precisa ser editado amanhã, e o que deve ser postado na sexta-feira. Tudo conectado.
                  </p>
                  <Link to="/auth" className="inline-flex items-center text-[var(--color-accent-strong)] font-semibold hover:text-[var(--color-ink)] transition-colors">
                    Explorar calendário
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                
                {/* Visual Calendar Graphic */}
                <div className="bg-[var(--color-surface)] rounded-[2rem] border border-[var(--color-border-soft)] p-6 shadow-inner hidden md:block transform transition-transform duration-500 hover:scale-[1.02]">
                  <div className="flex justify-between items-center mb-6">
                    <div className="font-semibold text-[var(--color-ink)]">Novembro 2026</div>
                    <div className="flex gap-2">
                       <div className="w-7 h-7 rounded-lg border border-[var(--color-border-soft)] bg-white flex items-center justify-center shadow-sm text-[var(--color-text-muted)]"><ChevronRight className="w-4 h-4 rotate-180" /></div>
                       <div className="w-7 h-7 rounded-lg border border-[var(--color-border-soft)] bg-white flex items-center justify-center shadow-sm text-[var(--color-text-muted)]"><ChevronRight className="w-4 h-4" /></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-3">
                    {Array.from({length: 10}).map((_, i) => (
                      <div key={i} className={`h-24 rounded-xl border border-[var(--color-border-soft)] bg-white p-2.5 shadow-sm ${i===3 ? 'ring-2 ring-[var(--color-accent)] ring-offset-2' : ''}`}>
                        <span className="text-xs font-semibold text-[var(--color-text-muted)]">{i + 14}</span>
                        {i === 3 && (
                          <div className="mt-2 text-[9px] font-bold bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] py-1.5 px-2 rounded-lg">Gravação</div>
                        )}
                        {i === 5 && (
                          <div className="mt-2 text-[9px] font-bold bg-[var(--color-info-soft)] text-[var(--color-info-ink)] py-1.5 px-2 rounded-lg">Postagem</div>
                        )}
                        {i === 8 && (
                          <div className="mt-2 text-[9px] font-bold bg-[var(--color-success-soft)] text-[var(--color-success-ink)] py-1.5 px-2 rounded-lg">Entrega</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- MODOS OPERACIONAIS (Vertical Tabs Concept) --- */}
        <section id="modos" className="py-24 bg-[var(--color-ink)] text-white">
          <div className="max-w-[1280px] mx-auto px-6">
            <div className="text-center max-w-[800px] mx-auto mb-16 md:mb-24">
              <span className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/80 mb-6">
                Modos de Operação
              </span>
              <h2 className="text-[2.5rem] md:text-[4rem] leading-[1.1] font-semibold tracking-[-0.04em] mb-6">
                Projetado para o<br/> seu modo de criar.
              </h2>
              <p className="text-lg md:text-xl text-white/60">
                Seja montando um calendário de postagens ou organizando a pré-produção de um set complexo de filmagem. O sistema roda da mesa de edição até o celular.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Card 1 */}
              <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 hover:bg-white/10 transition-colors group">
                <MonitorPlay className="w-10 h-10 text-[#ff9e7a] mb-8" />
                <h3 className="text-3xl font-semibold mb-4">Social Media</h3>
                <p className="text-white/60 leading-relaxed mb-8">
                  Aprove publicações com o cliente, delegue textos e crie um pipeline contínuo de conteúdos sem dor de cabeça.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 className="w-5 h-5 text-[#ff9e7a]" /> Calendário Editorial</li>
                  <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 className="w-5 h-5 text-[#ff9e7a]" /> Workflow de Aprovação</li>
                </ul>
              </div>

              {/* Card 2 */}
              <div className="bg-gradient-to-b from-white/10 to-white/5 border border-white/20 rounded-[2.5rem] p-10 transform lg:-translate-y-6 shadow-2xl shadow-black/50 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-[var(--color-accent)]/20 blur-[50px] rounded-full" />
                <Clapperboard className="w-10 h-10 text-white mb-8 relative z-10" />
                <h3 className="text-3xl font-semibold mb-4 relative z-10">Filmmaking</h3>
                <p className="text-white/70 leading-relaxed mb-8 relative z-10">
                  Gerencie todo o ciclo de vida do vídeo. Da definição de equipamentos na pré-produção às revisões de corte final.
                </p>
                <ul className="space-y-3 relative z-10">
                  <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 className="w-5 h-5 text-white" /> Gestão de Diárias (Set)</li>
                  <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 className="w-5 h-5 text-white" /> Status de Pós/Edição</li>
                </ul>
              </div>

              {/* Card 3 */}
              <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 hover:bg-white/10 transition-colors group">
                <Workflow className="w-10 h-10 text-[#a9bfe9] mb-8" />
                <h3 className="text-3xl font-semibold mb-4">Híbrido</h3>
                <p className="text-white/60 leading-relaxed mb-8">
                  Produz audiovisual e corta para as redes? Unifique as demandas robustas com a rotina diária em um mesmo sistema.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 className="w-5 h-5 text-[#a9bfe9]" /> Projetos vinculados</li>
                  <li className="flex items-center gap-3 text-sm font-medium"><CheckCircle2 className="w-5 h-5 text-[#a9bfe9]" /> Centralização de time</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* --- METRICS / TRUST --- */}
        <section className="py-24 px-6 border-b border-[var(--color-border-soft)]">
           <div className="max-w-[1280px] mx-auto">
             <div className="grid md:grid-cols-4 gap-8 divide-y md:divide-y-0 md:divide-x divide-[var(--color-border-soft)]">
                <div className="text-center pt-8 md:pt-0">
                  <div className="text-5xl font-bold tracking-tight text-[var(--color-ink)] mb-3">3x</div>
                  <div className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Entregas mais rápidas</div>
                </div>
                <div className="text-center pt-8 md:pt-0">
                  <div className="text-5xl font-bold tracking-tight text-[var(--color-ink)] mb-3">0</div>
                  <div className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Atrasos por falha</div>
                </div>
                <div className="text-center pt-8 md:pt-0">
                  <div className="text-5xl font-bold tracking-tight text-[var(--color-ink)] mb-3">100%</div>
                  <div className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Controle do Pipeline</div>
                </div>
                <div className="text-center pt-8 md:pt-0">
                  <div className="text-5xl font-bold tracking-tight text-[var(--color-ink)] mb-3">+40h</div>
                  <div className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">Economizadas no mês</div>
                </div>
             </div>
           </div>
        </section>

        {/* --- FINAL CTA --- */}
        <section className="relative py-32 px-6 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[var(--color-surface-soft)] -z-10" />
          
          <div className="max-w-[860px] mx-auto text-center relative z-10 overflow-hidden rounded-[3rem] border border-white/60 shadow-[0_40px_120px_rgba(23,34,48,0.14)]">
            {/* Grainient background — same as Hero */}
            <div className="absolute inset-0 -z-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,158,122,0.55),transparent_40%),radial-gradient(circle_at_bottom_right,rgba(94,156,255,0.4),transparent_40%),linear-gradient(160deg,#e8f0fa_0%,#f5ddd7_100%)]" />
              <Grainient
                blendAngle={0}
                blendSoftness={0.05}
                centerX={0}
                centerY={0}
                className="h-full w-full opacity-90"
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

            {/* Glass inner card */}
            <div className="relative z-10 px-8 py-20 sm:px-16">
              <div className="w-16 h-16 rounded-2xl bg-white/20 border border-white/40 backdrop-blur-md text-[var(--color-ink)] flex items-center justify-center mx-auto mb-8 shadow-lg">
                <TrendingUp className="w-8 h-8" />
              </div>
              <h2 className="text-[2.5rem] md:text-[4rem] leading-[1.1] font-semibold tracking-tight text-[var(--color-ink)] mb-6">
                Pronto para evoluir a sua operação?
              </h2>
              <p className="text-xl text-[var(--color-ink)]/60 mb-10 max-w-[600px] mx-auto">
                Junte-se a criativos e produtores que já abandonaram o caos das planilhas e fecharam as abas desnecessárias do navegador.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/auth" className="w-full sm:w-auto inline-flex items-center justify-center h-14 px-10 rounded-full bg-[var(--color-ink)] text-white font-bold text-[16px] shadow-[0_16px_30px_rgba(23,34,48,0.25)] hover:shadow-[0_20px_40px_rgba(23,34,48,0.35)] hover:-translate-y-1 transition-all duration-300">
                  Criar minha conta gratuita
                </Link>
              </div>
              <p className="mt-6 text-sm font-semibold text-[var(--color-ink)]/50 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[var(--color-success-ink)]" /> Sem risco, comece grátis hoje.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="bg-white border-t border-[var(--color-border-soft)] pt-20 pb-10 px-6">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-16">
            <div className="col-span-2 md:col-span-2">
              <Link to="/" className="mb-6 inline-flex">
                <BrandLogo
                  iconClassName="h-6 w-6 rounded-md gap-[2px] p-1 shadow-sm"
                  labelClassName="text-lg font-semibold tracking-tight text-[var(--color-ink)]"
                />
              </Link>
              <p className="text-[var(--color-text-muted)] text-sm max-w-[300px] leading-relaxed mb-6">
                Software de gestão de operações criativas (Creative Ops). Planeje, execute e entregue conteúdo com previsibilidade.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold text-[var(--color-ink)] mb-4">Produto</h4>
              <ul className="space-y-3 text-sm text-[var(--color-text-muted)]">
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Workspace</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Social Media</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Filmmaker</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Preços</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-[var(--color-ink)] mb-4">Recursos</h4>
              <ul className="space-y-3 text-sm text-[var(--color-text-muted)]">
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Central de Ajuda</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Comunidade</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Atualizações</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-[var(--color-ink)] mb-4">Empresa</h4>
              <ul className="space-y-3 text-sm text-[var(--color-text-muted)]">
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Sobre</a></li>
                <li><a href="#" className="hover:text-[var(--color-ink)] transition-colors">Contato</a></li>
                <li><Link to="/auth" className="hover:text-[var(--color-ink)] transition-colors">Login</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[var(--color-border-soft)] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-[var(--color-text-muted)]">
              © 2026 Clivio Tech. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
