import React from 'react';

export function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,var(--color-info-soft),transparent_30%),linear-gradient(135deg,var(--color-bg-base)_0%,var(--color-bg-warm)_52%,var(--color-bg-tint)_100%)] px-6">
      <div className="w-full max-w-lg rounded-[36px] border border-white/70 bg-white/65 p-8 shadow-[0_24px_80px_rgba(0,0,0,0.08)] backdrop-blur-xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-text-muted)]">Workspace</p>
        <h1 className="mt-4 text-4xl font-light text-[var(--color-ink)]">Carregando a operacao</h1>
        <p className="mt-3 text-sm text-[var(--color-text-muted)]">Preparando clientes, conteudos, campanhas, tarefas e calendario editorial.</p>
        <div className="mt-8 h-2 overflow-hidden rounded-full bg-[var(--color-border)]">
          <div className="h-full w-1/3 animate-[pulse_1.1s_ease-in-out_infinite] rounded-full bg-[var(--color-ink)]" />
        </div>
      </div>
    </div>
  );
}