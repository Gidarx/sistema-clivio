import React from 'react';
import { cn } from '../../utils/format';

type FieldProps = React.PropsWithChildren<{
  label: string;
  hint?: string;
  className?: string;
  required?: boolean;
}>;

export function Field({ label, hint, className, children, required = false }: FieldProps) {
  return (
    <label className={cn('flex flex-col gap-2', className)}>
      <span className="text-sm font-medium text-[var(--color-ink)]">
        {label}
        {required ? <span className="ml-1 text-[var(--color-danger-border)]">*</span> : null}
      </span>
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

type SegmentedControlOption = {
  label: string;
  value: string;
};

type SegmentedControlProps = {
  value: string;
  onChange: (value: string) => void;
  options: SegmentedControlOption[];
  className?: string;
};

export function SegmentedControl({ value, onChange, options, className }: SegmentedControlProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap gap-2 rounded-[20px] border border-[var(--color-border)] bg-white/80 p-2',
        className,
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={isActive}
            className={cn(
              'rounded-[14px] px-3 py-2 text-sm font-medium transition',
              isActive
                ? 'bg-[var(--color-ink)] text-white shadow-sm'
                : 'text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

type SubmitBarProps = {
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel: string;
  cancelTestId?: string;
  submitTestId?: string;
};

export function SubmitBar({ onCancel, isSubmitting, submitLabel, cancelTestId, submitTestId }: SubmitBarProps) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-dashed border-[var(--color-border)] pt-5 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        data-testid={cancelTestId}
        className="rounded-full border border-[var(--color-border)] px-5 py-3 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-white"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={isSubmitting}
        data-testid={submitTestId}
        className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black disabled:cursor-wait disabled:opacity-70"
      >
        {isSubmitting ? 'Salvando...' : submitLabel}
      </button>
    </div>
  );
}
