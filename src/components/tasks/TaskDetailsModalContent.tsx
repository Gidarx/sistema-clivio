import React from 'react';
import { ActivitySquare, Clock3, Link2, UserRound } from 'lucide-react';
import { Task } from '../../types';
import { PRIORITY_LABELS, TASK_STATUS_LABELS, formatDateTime } from '../../utils/format';
import { Badge } from '../ui/Badge';

export type TaskDetailsRelatedLink = {
  id: string;
  label: string;
  value: string;
  actionLabel: string;
  onOpen: () => void;
};

type TaskDetailsModalContentProps = {
  task: Task;
  assigneeName?: string;
  onEdit: () => void;
  onToggleComplete: () => void;
  onToggleCanceled: () => void;
  relatedLinks: TaskDetailsRelatedLink[];
};

function getStatusTone(status: Task['status']): 'slate' | 'amber' | 'green' | 'red' {
  if (status === 'late') return 'red';
  if (status === 'completed') return 'green';
  if (status === 'in_progress') return 'amber';
  return 'slate';
}

function getPriorityTone(priority: Task['priority']): 'slate' | 'amber' | 'red' {
  if (priority === 'urgent') return 'red';
  if (priority === 'high') return 'amber';
  return 'slate';
}

export function TaskDetailsModalContent({
  task,
  assigneeName,
  onEdit,
  onToggleComplete,
  onToggleCanceled,
  relatedLinks,
}: TaskDetailsModalContentProps) {
  return (
    <div className="flex flex-col gap-6">
      <header className="relative overflow-hidden rounded-[28px] border border-black/5 bg-[#0a0a0b] p-6 text-white shadow-xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={getStatusTone(task.status)} className="px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]">
                {TASK_STATUS_LABELS[task.status]}
              </Badge>
              <Badge tone={getPriorityTone(task.priority)} className="px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]">
                {PRIORITY_LABELS[task.priority]}
              </Badge>
            </div>
            <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{task.title}</h2>
            <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-white/70">
              {task.description || 'Sem descricao detalhada.'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-[20px] border border-white/5 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Prazo</p>
              <p className="mt-2 text-[15px] font-medium">{formatDateTime(task.deadline)}</p>
              <p className="mt-1 text-[12px] text-white/55">Criada em {formatDateTime(task.createdAt)}</p>
            </div>
            <div className="rounded-[20px] border border-white/5 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Ownership</p>
              <p className="mt-2 text-[15px] font-medium">{assigneeName ?? 'Sem responsavel'}</p>
              <p className="mt-1 text-[12px] text-white/55">Leitura rapida do dono atual da demanda.</p>
            </div>
            <div className="rounded-[20px] border border-white/5 bg-white/5 p-4 backdrop-blur-md">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Vinculos</p>
              <p className="mt-2 text-[15px] font-medium">{relatedLinks.length}</p>
              <p className="mt-1 text-[12px] text-white/55">Cliente, campanha, conteudo, projeto ou producao.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[13px] font-semibold text-black transition hover:bg-white/90"
            >
              Editar tarefa
            </button>
            {task.status !== 'canceled' ? (
              <button
                type="button"
                onClick={onToggleComplete}
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-transparent px-6 text-[13px] font-semibold text-white transition hover:bg-white/10 hover:border-white/30"
              >
                {task.status === 'completed' ? 'Reabrir' : 'Concluir'}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onToggleCanceled}
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-transparent px-6 text-[13px] font-semibold text-white transition hover:bg-white/10 hover:border-white/30"
            >
              {task.status === 'canceled' ? 'Reativar' : 'Cancelar'}
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute right-0 top-0 h-[250px] w-[250px] -translate-y-1/2 translate-x-1/3 rounded-full bg-white/10 blur-[90px]" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-[200px] w-[200px] translate-y-1/2 -translate-x-1/2 rounded-full bg-white/5 blur-[70px]" />
      </header>

      <div className="grid gap-5">
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 border-b border-dashed border-[var(--color-border)] pb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <ActivitySquare className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Resumo da tarefa</h3>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Status</p>
              <p className="mt-2 text-2xl font-light text-[var(--color-ink)]">{TASK_STATUS_LABELS[task.status]}</p>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Prioridade</p>
              <p className="mt-2 text-2xl font-light text-[var(--color-ink)]">{PRIORITY_LABELS[task.priority]}</p>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Prazo final</p>
              <p className="mt-2 text-[15px] font-medium text-[var(--color-ink)]">{formatDateTime(task.deadline)}</p>
            </div>
          </div>
        </section>

        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 border-b border-dashed border-[var(--color-border)] pb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <Clock3 className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Observacoes internas</h3>
          </div>

          <p className="mt-6 whitespace-pre-wrap text-[14px] leading-relaxed text-[var(--color-text-muted)]">
            {task.notes || 'Sem observacoes registradas.'}
          </p>
        </section>

        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 border-b border-dashed border-[var(--color-border)] pb-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <Link2 className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Contexto relacionado</h3>
          </div>

          <div className="mt-6 space-y-3">
            {relatedLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={link.onOpen}
                className="flex w-full items-center justify-between rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
              >
                <div className="min-w-0 pr-4">
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">{link.label}</p>
                  <p className="mt-1 truncate font-semibold text-[var(--color-ink)]">{link.value}</p>
                </div>
                <div className="flex items-center gap-2 text-[12px] font-medium text-[var(--color-text-muted)]">
                  <UserRound className="h-4 w-4" />
                  <span>{link.actionLabel}</span>
                </div>
              </button>
            ))}
            {!relatedLinks.length ? <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhum vinculo operacional encontrado.</p> : null}
          </div>
        </section>
      </div>
    </div>
  );
}
