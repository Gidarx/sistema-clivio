import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Clapperboard, CalendarClock, Camera, Rss, Layers, CheckCircle2 } from "lucide-react";
import Grainient from "../components/ui/Grainient";

export default function Landing() {
  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-ink)] selection:bg-[var(--color-accent-soft)] selection:text-[var(--color-accent-ink)]">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between border-b border-[var(--color-border-soft)] bg-white/80 px-6 py-4 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <Layers className="h-6 w-6 text-[var(--color-accent)]" />
          <span className="text-xl font-bold tracking-tight">Crextio</span>
        </div>
        <Link
          to="/auth"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm font-medium text-white transition-all hover:scale-105 hover:bg-[var(--color-ink)]/90 hover:shadow-lg"
        >
          Entrar no Workspace
          <ArrowRight className="h-4 w-4" />
        </Link>
      </nav>

      {/* Hero Section */}
      <main className="relative pt-32 pb-16 lg:pt-40 lg:pb-24 overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 -z-10 h-full w-full overflow-hidden opacity-30">
          <Grainient
            color1="#ff9e7a"
            color2="#f6e2db"
            color3="#172230"
            zoom={0.8}
            className="h-full w-full opacity-60"
          />
        </div>

        <div className="container mx-auto px-6 text-center">
          <div className="mx-auto max-w-4xl space-y-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] px-4 py-1.5 text-sm font-semibold text-[var(--color-accent-ink)] shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-accent)] opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-accent)]"></span>
              </span>
              Lançamento Oficial
            </span>
            
            <h1 className="text-5xl font-bold tracking-tight text-[var(--color-ink)] sm:text-7xl lg:text-[80px] lg:leading-[1.1]">
              A base operacional de <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-info-ink)]">
                Criadores e Produtoras
              </span>
            </h1>
            
            <p className="mx-auto max-w-2xl text-lg leading-relaxed text-[var(--color-text-muted)] sm:text-xl">
              Uma única plataforma desenhada estrategicamente para organizar e escalar o seu negócio. Seja gerenciando grades de <strong>Social Media</strong> ou orquestrando diárias de <strong>Filmmakers</strong>.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row pt-4">
              <Link
                to="/auth"
                className="group flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-ink)] px-8 py-4 text-base font-medium text-white transition-all hover:scale-105 hover:bg-black hover:shadow-xl sm:w-auto"
              >
                Começar gratuitamente
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Feature Split Section */}
      <section className="container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Uma plataforma. <br/>Dois perfis operacionais.</h2>
          <p className="mt-4 text-[var(--color-text-muted)]">O dashboard se adapta à sua esteira de produção.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Social Media Card */}
          <div className="group relative overflow-hidden rounded-[32px] border border-[var(--color-border-soft)] bg-white p-8 transition-shadow hover:shadow-[0_32px_80px_rgba(10,10,10,0.08)] sm:p-10">
            <div className="absolute right-0 top-0 h-64 w-64 -translate-y-1/2 translate-x-1/3 rounded-full bg-[var(--color-info-soft)] blur-3xl opacity-50 transition-transform group-hover:scale-110" />
            <div className="relative mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-info-soft)] text-[var(--color-info-ink)] shadow-inner">
              <Rss className="h-7 w-7" />
            </div>
            <h3 className="mb-4 text-2xl font-bold">Modo Social Media</h3>
            <p className="mb-8 text-[var(--color-text-muted)] leading-relaxed">
              Desenvolvido para agências e analistas. Controle sua grade mensal, aprove campanhas e coordene o fluxo editorial com precisão matemática.
            </p>
            <ul className="space-y-4">
              {[
                "Calendário Editorial interativo",
                "Gestão de briefings e copys",
                "Aprovação de peças de conteúdo",
                "Controle de clientes e franquias mensais"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-[15px] font-medium text-[var(--color-ink)]">
                  <CheckCircle2 className="h-5 w-5 text-[var(--color-info-ink)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Filmmaker Card */}
          <div className="group relative overflow-hidden rounded-[32px] border border-[var(--color-border-soft)] bg-white p-8 transition-shadow hover:shadow-[0_32px_80px_rgba(10,10,10,0.08)] sm:p-10">
            <div className="absolute right-0 top-0 h-64 w-64 -translate-y-1/2 translate-x-1/3 rounded-full bg-[var(--color-accent-soft)] blur-3xl opacity-50 transition-transform group-hover:scale-110" />
            <div className="relative mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-accent-soft)] text-[var(--color-accent-ink)] shadow-inner">
              <Clapperboard className="h-7 w-7" />
            </div>
            <h3 className="mb-4 text-2xl font-bold">Modo Filmmaker</h3>
            <p className="mb-8 text-[var(--color-text-muted)] leading-relaxed">
              O pipeline perfeito para produtoras e videomakers independentes. Centralize cronogramas, roteiros, diárias de gravação e entregáveis.
            </p>
            <ul className="space-y-4">
              {[
                "Diárias de Gravação e Produção",
                "Workflows com referências e links",
                "Gestão de pastas de projeto por Cliente",
                "Acompanhamento de entregáveis (V1, Final)"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-[15px] font-medium text-[var(--color-ink)]">
                  <CheckCircle2 className="h-5 w-5 text-[var(--color-accent)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="relative border-t border-[var(--color-border-soft)] bg-white py-16 text-center">
        <div className="container mx-auto px-6">
          <h2 className="mb-6 text-3xl font-bold tracking-tight">Pronto para elevar o nível da sua operação?</h2>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-8 py-3 text-base font-medium text-white transition hover:scale-105"
          >
            Acessar Plataforma Livre
          </Link>
          <div className="mt-16 border-t border-[var(--color-border)] pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[var(--color-text-muted)]">
            <div className="flex items-center gap-2 font-bold max-w-fit">
              <Layers className="h-4 w-4" /> Crextio
            </div>
            <p>© {new Date().getFullYear()} Crextio. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

