import { ArrowRight, Bug, LayoutGrid, MessageSquareMore, Sparkles } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';
import { Modal } from '../ui/Modal';

type DashboardWelcomeModalProps = {
  open: boolean;
  onClose: () => void;
};

const highlightCards = [
  {
    title: 'Explore sem medo',
    description: 'Navegue, cadastre, edite, clique e percorra os fluxos livremente.',
    icon: LayoutGrid,
    shellClassName: 'border-[var(--color-info-border)] bg-gradient-to-b from-[var(--color-info-soft)]/40 to-transparent hover:border-[var(--color-info-ink)]/30',
    iconShellClassName: 'bg-[var(--color-info-soft)] text-[var(--color-info-ink)]',
  },
  {
    title: 'Reporte bugs',
    description: 'Erros e comportamentos inesperados são prioridade nesta fase de testes.',
    icon: Bug,
    shellClassName: 'border-[var(--color-accent-border)] bg-gradient-to-b from-[var(--color-accent-soft)]/40 to-transparent hover:border-[var(--color-accent-strong)]/30',
    iconShellClassName: 'bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)]',
  },
  {
    title: 'Sugira melhorias',
    description: 'Feedback visual, usabilidade e funcionalidade ajudam a evoluir a Clivio.',
    icon: MessageSquareMore,
    shellClassName: 'border-[var(--color-success-border)] bg-gradient-to-b from-[var(--color-success-soft)]/40 to-transparent hover:border-[var(--color-success-ink)]/30',
    iconShellClassName: 'bg-[var(--color-success-soft)] text-[var(--color-success-ink)]',
  },
];

export function DashboardWelcomeModal({ open, onClose }: DashboardWelcomeModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Seja bem-vindo(a) à Clivio!"
      description="Estamos muito felizes em ter você participando desta fase de testes da plataforma."
    >
      <div className="space-y-6 sm:space-y-8">
        {/* Hero Section */}
        <div className="group relative overflow-hidden rounded-[24px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-sm transition-all duration-500 hover:shadow-md sm:p-8">
          {/* Ambient Background Glows */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent-glow)]/30 blur-[60px] transition-transform duration-1000 group-hover:scale-110" />
          <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-[var(--color-info-soft)]/50 blur-[60px] transition-transform duration-1000 group-hover:scale-110" />

          <div className="relative flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center justify-center rounded-2xl border border-[var(--color-border-soft)] bg-white/60 px-4 py-2.5 shadow-[0_8px_16px_rgba(23,34,48,0.04)] backdrop-blur-md">
                <BrandLogo iconClassName="shadow-sm" />
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)]/50 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--color-accent-strong)] shadow-sm backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                Fase de testes
              </div>
            </div>

            <div className="max-w-3xl">
              <h3 className="text-[26px] font-semibold tracking-[-0.03em] text-[var(--color-ink)] sm:text-[32px] sm:leading-[1.2]">
                Seu uso real vai ajudar a lapidar a plataforma.
              </h3>
              <p className="mt-4 max-w-2xl text-[15px] leading-[1.7] text-[var(--color-text-muted)] sm:text-[16px]">
                A ideia é que você explore o sistema com liberdade e teste o máximo possível: navegação, cadastros,
                edições, fluxos, telas, botões, organização das informações e tudo o que fizer sentido na sua
                experiência de uso.
              </p>
            </div>
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid gap-4 sm:grid-cols-3">
          {highlightCards.map((card, index) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className={`group relative overflow-hidden rounded-[20px] border p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${card.shellClassName}`}
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Subtle top inner glow on hover */}
                <div className="absolute inset-0 bg-gradient-to-b from-white/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                
                <div className={`relative flex h-12 w-12 items-center justify-center rounded-[14px] border border-white/20 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${card.iconShellClassName}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="relative mt-5">
                  <h4 className="text-[15px] font-semibold text-[var(--color-ink)]">{card.title}</h4>
                  <p className="mt-2 text-[13px] leading-[1.6] text-[var(--color-text-muted)]">{card.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Feedback Section */}
        <div className="relative overflow-hidden rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-sm sm:p-7">
          {/* Left accent line */}
          <div className="absolute bottom-0 left-0 top-0 w-1 bg-gradient-to-b from-[var(--color-accent-strong)] to-[var(--color-info-ink)]" />
          
          <div className="space-y-4 pl-2 text-[14px] leading-[1.7] text-[var(--color-text-muted)] sm:text-[15px]">
            <p>
              Caso encontre algum erro, bug ou comportamento inesperado, pedimos que nos reporte. Isso vai nos ajudar a
              corrigir problemas e melhorar a estabilidade da plataforma.
            </p>
            <p>
              Além disso, se durante o uso você perceber qualquer ponto que possa ser melhorado, seja na parte visual,
              na usabilidade ou em alguma funcionalidade, fique à vontade para compartilhar sua opinião. Toda sugestão é
              muito bem-vinda e pode contribuir diretamente para a evolução da Clivio.
            </p>
            <p className="font-medium text-[var(--color-ink)]">
              Obrigado por testar e por fazer parte da construção desse produto conosco. 🤝
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col items-center gap-5 border-t border-[var(--color-border-soft)] pt-6 sm:flex-row sm:justify-between sm:gap-4">
          <p className="flex items-center gap-2 text-[14px] text-[var(--color-text-muted)]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success-ink)]">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            Pronto para começar os testes?
          </p>
          <button
            type="button"
            onClick={onClose}
            className="group relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[var(--color-ink)] px-6 py-3.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_rgba(23,34,48,0.12)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(23,34,48,0.2)] active:translate-y-0 sm:w-auto"
          >
            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            Começar a testar
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </Modal>
  );
}
