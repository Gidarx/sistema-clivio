import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../utils/format';

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  tone?: 'dark' | 'light' | 'alert' | 'accent';
};

const toneClasses = {
  dark: {
    shell: 'border-transparent bg-[var(--color-ink)] text-white shadow-[0_18px_42px_rgba(38,36,33,0.18)]',
    label: 'text-white/62',
    hint: 'text-white/72',
    iconShell: 'border-white/10 bg-white/8',
    icon: 'text-white',
  },
  light: {
    shell: 'border border-[var(--color-border-soft)] bg-[var(--color-surface)] text-[var(--color-ink)] shadow-[0_10px_40px_rgba(33,33,33,0.06)] backdrop-blur-xl',
    label: 'text-[var(--color-text-muted)]',
    hint: 'text-[var(--color-text-muted)]',
    iconShell: 'border-[var(--color-border)] bg-[var(--color-surface-soft)]',
    icon: 'text-[var(--color-ink)]',
  },
  alert: {
    shell: 'border border-[var(--color-danger-border)] bg-[var(--color-danger-soft)] text-[var(--color-danger-ink)] shadow-[0_12px_32px_rgba(184,83,68,0.12)]',
    label: 'text-[var(--color-danger-ink)]',
    hint: 'text-[var(--color-danger-muted)]',
    iconShell: 'border-[var(--color-danger-border)] bg-white/55',
    icon: 'text-[var(--color-danger-ink)]',
  },
  accent: {
    shell: 'border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent-strong)] shadow-[0_12px_32px_rgba(173,130,43,0.14)]',
    label: 'text-[var(--color-accent-ink)]',
    hint: 'text-[var(--color-accent-ink)]',
    iconShell: 'border-[var(--color-accent-border)] bg-white/45',
    icon: 'text-[var(--color-accent-icon)]',
  },
};

export function StatCard({ icon: Icon, label, value, hint, tone = 'light' }: StatCardProps) {
  const colors = toneClasses[tone];

  return (
    <section className={cn('rounded-[28px] p-5', colors.shell)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={cn('text-[11px] font-semibold uppercase tracking-[0.24em]', colors.label)}>{label}</p>
          <div className="mt-3 text-4xl font-light leading-none">{value}</div>
          {hint ? <p className={cn('mt-3 text-sm', colors.hint)}>{hint}</p> : null}
        </div>
        <div className={cn('rounded-full border p-3', colors.iconShell)}>
          <Icon className={cn('h-5 w-5', colors.icon)} />
        </div>
      </div>
    </section>
  );
}
