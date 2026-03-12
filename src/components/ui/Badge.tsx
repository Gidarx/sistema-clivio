import React from 'react';
import { cn } from '../../utils/format';

type BadgeProps = {
  children: React.ReactNode;
  tone?: 'slate' | 'amber' | 'green' | 'red' | 'blue';
  className?: string;
};

const toneClasses: Record<NonNullable<BadgeProps['tone']>, string> = {
  slate: 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)]',
  amber: 'border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] text-[var(--color-accent-ink)]',
  green: 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success-ink)]',
  red: 'border-[var(--color-danger-border)] bg-[var(--color-danger-soft)] text-[var(--color-danger-ink)]',
  blue: 'border-[var(--color-info-border)] bg-[var(--color-info-soft)] text-[var(--color-info-ink)]',
};

export function Badge({ children, tone = 'slate', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]',
        toneClasses[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
