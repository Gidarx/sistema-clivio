import React from 'react';
import { cn } from '../../utils/format';

type CardProps = React.PropsWithChildren<{
  className?: string;
}>;

function hasUtilityClass(className: string | undefined, matcher: (token: string) => boolean) {
  if (!className) return false;
  return className
    .split(/\s+/)
    .map((token) => token.split(':').pop() ?? token)
    .some((token) => matcher(token));
}

export function Card({ children, className }: CardProps) {
  const hasCustomBackground = hasUtilityClass(className, (token) => token.startsWith('bg-'));
  const hasCustomPadding = hasUtilityClass(className, (token) => /^p[trblxy]?-.+/.test(token));
  const hasCustomBorder = hasUtilityClass(className, (token) => token === 'border' || token.startsWith('border-'));

  return (
    <section
      className={cn(
        'rounded-[28px] border shadow-[0_10px_40px_rgba(33,33,33,0.06)]',
        hasCustomBackground ? 'backdrop-blur-0' : 'bg-[var(--color-surface)] backdrop-blur-xl',
        hasCustomPadding ? '' : 'p-5',
        hasCustomBorder ? '' : hasCustomBackground ? 'border-transparent' : 'border-[var(--color-border-soft)]',
        className,
      )}
    >
      {children}
    </section>
  );
}
