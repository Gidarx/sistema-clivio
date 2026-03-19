import { cn } from '../../utils/format';

type BrandLogoProps = {
  className?: string;
  iconClassName?: string;
  label?: string;
  labelClassName?: string;
  showLabel?: boolean;
};

export function BrandLogo({
  className,
  iconClassName,
  label = 'Clivio',
  labelClassName,
  showLabel = true,
}: BrandLogoProps) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3', className)}>
      <div
        className={cn(
          'relative grid h-10 w-10 shrink-0 grid-cols-2 gap-1 rounded-[1rem] bg-[var(--color-ink)] p-2 shadow-[0_12px_30px_rgba(23,34,48,0.16)]',
          iconClassName,
        )}
      >
        <span className="absolute inset-0 rounded-[1rem] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.16),transparent_50%)]" />
        <span className="rounded-full bg-white" />
        <span className="rounded-full bg-[var(--color-accent)]" />
        <span className="rounded-full bg-[var(--color-info-border)]" />
        <span className="rounded-full bg-white/70" />
      </div>

      {showLabel ? (
        <span
          className={cn(
            'truncate text-[16px] font-semibold leading-none tracking-[-0.03em] text-[var(--color-ink)]',
            labelClassName,
          )}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}
