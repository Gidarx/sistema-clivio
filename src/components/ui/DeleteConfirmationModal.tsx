import React from 'react';
import { Trash2 } from 'lucide-react';
import { Modal } from './Modal';

type DeleteConfirmationModalProps = {
  open: boolean;
  title: string;
  description: string;
  targetLabel?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmButtonTestId?: string;
  cancelButtonTestId?: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteConfirmationModal({
  open,
  title,
  description,
  targetLabel,
  confirmLabel = 'Excluir',
  cancelLabel = 'Cancelar',
  confirmButtonTestId,
  cancelButtonTestId,
  onCancel,
  onConfirm,
}: DeleteConfirmationModalProps) {
  return (
    <Modal open={open} title={title} description={description} onClose={onCancel} size="md">
      <div className="space-y-6">
        <div className="rounded-[28px] border border-[var(--color-danger-border)] bg-[linear-gradient(135deg,rgba(255,245,242,1),rgba(255,255,255,1))] p-6 shadow-[0_18px_44px_rgba(179,80,53,0.08)]">
          <div className="flex items-start gap-4">
            <div className="rounded-full bg-white p-3 text-[var(--color-danger-ink)] shadow-sm">
              <Trash2 className="h-5 w-5" />
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-danger-ink)]">Confirmação</p>
                <h3 className="mt-2 text-xl font-semibold text-[var(--color-ink)]">Revise antes de excluir</h3>
              </div>
              <p className="text-sm leading-6 text-[var(--color-text-muted)]">{description}</p>
              {targetLabel ? (
                <div className="rounded-[22px] border border-white/70 bg-white/80 p-4 text-sm leading-6 text-[var(--color-text-muted)]">
                  Item alvo: <span className="font-semibold text-[var(--color-ink)]">{targetLabel}</span>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="rounded-[22px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4 text-sm leading-6 text-[var(--color-text-muted)]">
          Essa ação remove o item da mesa ativa e exige um novo cadastro se você quiser trazê-lo de volta.
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            data-testid={cancelButtonTestId}
            className="rounded-full border border-[var(--color-border)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            data-testid={confirmButtonTestId}
            className="rounded-full bg-[var(--color-danger-ink)] px-5 py-3 text-sm font-medium text-white transition hover:opacity-90"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
