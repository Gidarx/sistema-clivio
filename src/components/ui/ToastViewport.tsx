import React from 'react';
import { CheckCircle2, CircleAlert, Info, X } from 'lucide-react';
import { Toast } from '../../types';
import { cn } from '../../utils/format';

type ToastViewportProps = {
  toasts: Toast[];
  onDismiss: (toastId: string) => void;
};

const toneMeta = {
  success: {
    icon: CheckCircle2,
    shell: 'border-[var(--color-success-border)] bg-[var(--color-success-soft)] text-[var(--color-success-ink)]',
  },
  error: {
    icon: CircleAlert,
    shell: 'border-[var(--color-danger-border)] bg-[var(--color-danger-soft)] text-[var(--color-danger-ink)]',
  },
  info: {
    icon: Info,
    shell: 'border-[var(--color-border)] bg-[var(--color-surface-soft)] text-[var(--color-text-muted)]',
  },
};

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-3">
      {toasts.map((toast) => {
        const meta = toneMeta[toast.tone];
        const Icon = meta.icon;
        return (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-[0_18px_40px_rgba(0,0,0,0.12)] backdrop-blur-xl',
              meta.shell,
            )}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="flex-1 text-sm font-medium">{toast.title}</p>
            <button type="button" onClick={() => onDismiss(toast.id)} className="rounded-full p-1 transition hover:bg-black/5">
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}