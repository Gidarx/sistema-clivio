import React from 'react';

type RouteLoadingStateProps = {
  title?: string;
  description?: string;
};

export function RouteLoadingState({
  title = 'Abrindo modulo',
  description = 'Carregando interface, dados iniciais e atalhos da area selecionada.',
}: RouteLoadingStateProps) {
  return (
    <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-white/78 p-8 shadow-[0_24px_70px_rgba(26,31,43,0.08)] backdrop-blur-xl">
      <div className="max-w-xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-text-muted)]">Carregando rota</p>
        <h2 className="mt-3 text-3xl font-light tracking-tight text-[var(--color-ink)]">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">{description}</p>
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_320px]">
        <div className="space-y-4">
          <div className="h-56 animate-pulse rounded-[28px] border border-[var(--color-border-soft)] bg-[linear-gradient(135deg,var(--color-surface-soft),white)]" />
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-[24px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]"
              />
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="h-40 animate-pulse rounded-[26px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]" />
          <div className="h-48 animate-pulse rounded-[26px] border border-[var(--color-border-soft)] bg-white/72" />
        </div>
      </div>
    </div>
  );
}
