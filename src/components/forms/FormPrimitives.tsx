import React from 'react';
import { cn } from '../../utils/format';

type FieldProps = React.PropsWithChildren<{
  label: string;
  hint?: string;
  className?: string;
}>;

export function Field({ label, hint, className, children }: FieldProps) {
  return (
    <label className={cn('flex flex-col gap-2', className)}>
      <span className="text-sm font-medium text-[var(--color-ink)]">{label}</span>
      {children}
      {hint ? <span className="text-xs text-[var(--color-text-muted)]">{hint}</span> : null}
    </label>
  );
}

const baseControl =
  'w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 text-sm text-[var(--color-ink)] outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-ink)] focus:bg-white';

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;
type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;
type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

export function Input(props: InputProps) {
  return <input {...props} className={cn(baseControl, props.className)} />;
}

export function Select(props: SelectProps) {
  return <select {...props} className={cn(baseControl, props.className)} />;
}

export function Textarea(props: TextareaProps) {
  return <textarea {...props} className={cn(baseControl, 'min-h-28 resize-y', props.className)} />;
}

type SubmitBarProps = {
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel: string;
};

export function SubmitBar({ onCancel, isSubmitting, submitLabel }: SubmitBarProps) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-dashed border-[var(--color-border)] pt-5 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-full border border-[var(--color-border)] px-5 py-3 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-white"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={isSubmitting}
        className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting ? 'Salvando...' : submitLabel}
      </button>
    </div>
  );
}