import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/format';

type ModalProps = React.PropsWithChildren<{
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  size?: 'md' | 'lg' | 'xl';
}>;

const sizeClasses: Record<NonNullable<ModalProps['size']>, string> = {
  md: 'max-w-2xl',
  lg: 'max-w-4xl',
  xl: 'max-w-6xl',
};

export function Modal({ children, open, title, description, onClose, size = 'lg' }: ModalProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return undefined;
    const handler = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, open]);

  useEffect(() => {
    if (!open) return;
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [description, open, title]);

  if (!open) return null;

  return (
    <div 
      className="animate-modal-backdrop fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-[var(--color-overlay)] p-4 py-6 backdrop-blur-md sm:p-6" 
      onClick={onClose}
    >
      <div
        className={cn(
          'animate-modal-content relative my-auto flex max-h-[calc(100vh-3rem)] sm:max-h-[calc(100vh-4rem)] w-full flex-col overflow-hidden rounded-[32px] border border-[var(--color-border-soft)] bg-white shadow-[0_32px_80px_rgba(17,24,39,0.2)] ring-1 ring-white/50',
          sizeClasses[size],
        )}
        onClick={(event) => event.stopPropagation()}
      >
        {/* Glow Decorativo de Fundo no Topo */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-[var(--color-info-soft)] blur-3xl opacity-50" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--color-accent-soft)] blur-3xl opacity-50" />

        <div className="relative z-10 flex shrink-0 items-start justify-between gap-6 border-b border-[var(--color-border-soft)] bg-[var(--color-surface)]/80 px-6 py-6 backdrop-blur-sm sm:px-8">
          <div>
            <h2 className="text-[22px] font-bold tracking-tight text-[var(--color-ink)] sm:text-[26px]">{title}</h2>
            {description ? <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-[var(--color-text-muted)] sm:text-[15px]">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Gravar ou Fechar Modal"
            className="group flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-white/90 text-[var(--color-text-muted)] shadow-sm transition-all hover:scale-105 hover:border-[var(--color-border-soft)] hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger-ink)] hover:shadow-md"
          >
            <X className="h-4 w-4 transition-transform group-hover:rotate-90" />
          </button>
        </div>

        <div ref={scrollContainerRef} className="relative z-10 min-h-0 overflow-y-auto px-6 py-6 sm:px-8 sm:py-8 bg-white">
          {children}
        </div>
      </div>
    </div>
  );
}
