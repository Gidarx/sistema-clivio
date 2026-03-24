import React, { useEffect, useState } from 'react';
import { AlertTriangle, LockKeyhole } from 'lucide-react';
import { Modal } from './Modal';

type ReauthenticationModalProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  isBusy?: boolean;
  onClose: () => void;
  onConfirm: (password: string) => Promise<void>;
};

export function ReauthenticationModal({
  open,
  title,
  description,
  confirmLabel,
  isBusy = false,
  onClose,
  onConfirm,
}: ReauthenticationModalProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setPassword('');
      setError(null);
    }
  }, [open]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    try {
      await onConfirm(password);
      setPassword('');
    } catch (nextError) {
      setError(nextError instanceof Error ? nextError.message : 'Nao foi possivel confirmar sua identidade.');
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!isBusy) onClose();
      }}
      title={title}
      description={description}
      size="md"
    >
      <form className="space-y-5" onSubmit={handleSubmit}>
        <div className="rounded-[24px] border border-[var(--color-info-border)] bg-[var(--color-info-soft)] p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-full bg-white/80 p-2 text-[var(--color-info-ink)]">
              <LockKeyhole className="h-4 w-4" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--color-info-ink)]">Confirmacao de identidade</p>
              <p className="text-sm leading-6 text-[var(--color-info-ink)]">
                Para concluir esta acao, confirme a senha da sessao atual. Essa confirmacao e exigida sempre que uma operacao
                sensivel tenta alterar acesso, identidade ou dados permanentes.
              </p>
            </div>
          </div>
        </div>

        <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
          <span>Senha atual</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            className="w-full rounded-2xl border border-[var(--color-border)] bg-white/90 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
            placeholder="Digite sua senha"
            disabled={isBusy}
          />
        </label>

        {error ? (
          <div className="rounded-[20px] border border-[var(--color-danger-border)] bg-[var(--color-danger-soft)] p-4 text-sm text-[var(--color-danger-ink)]">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            className="rounded-full border border-[var(--color-border)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isBusy || !password.trim()}
            className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isBusy ? 'Confirmando...' : confirmLabel}
          </button>
        </div>
      </form>
    </Modal>
  );
}
