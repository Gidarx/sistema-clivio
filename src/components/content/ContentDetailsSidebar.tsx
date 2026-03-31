import React from 'react';
import { AlignLeft, ChevronDown, History, Link2, Zap } from 'lucide-react';
import { Activity, Content, Resource, Task, User } from '../../types';
import { getResourceDisplayLocation } from '../../data/supabase/resourceStorage';
import { useAppContext } from '../../context/AppContext';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import {
  CHANNEL_LABELS,
  CONTENT_STATUS_LABELS,
  CONTENT_TYPE_LABELS,
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_KIND_LABELS,
  TASK_STATUS_LABELS,
  formatDate,
  formatDateTime,
  formatRelativeDeadline,
} from '../../utils/format';

type ContentDetailsSidebarProps = {
  content: Content;
  clientName?: string;
  campaignName?: string;
  detailsTasks: Task[];
  detailsResources: Resource[];
  contentActivities: Activity[];
  userRecord: Record<string, User>;
  onEdit: () => void;
  onDuplicate: () => void;
  onArchive: () => void;
  archiveButtonTestId?: string;
};

function getStatusTone(status: Content['status']): 'slate' | 'amber' | 'green' | 'red' {
  if (status === 'late') return 'red';
  if (status === 'ready' || status === 'published') return 'green';
  if (status === 'production') return 'amber';
  return 'slate';
}

function getTaskTone(status: Task['status']): 'slate' | 'amber' | 'green' | 'red' {
  if (status === 'late') return 'red';
  if (status === 'completed') return 'green';
  if (status === 'in_progress') return 'amber';
  return 'slate';
}

export function ContentDetailsSidebar({
  content,
  clientName,
  campaignName,
  detailsTasks,
  detailsResources,
  contentActivities,
  userRecord,
  onEdit,
  onDuplicate,
  onArchive,
  archiveButtonTestId,
}: ContentDetailsSidebarProps) {
  const { openResource } = useAppContext();

  return (
    <div className="flex flex-col gap-6">
      {/* Premium Header */}
      <header className="relative overflow-hidden rounded-[28px] border border-black/5 bg-[#0a0a0b] p-6 text-white shadow-xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={getStatusTone(content.status)} className="px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]">
              {CONTENT_STATUS_LABELS[content.status]}
            </Badge>
            <Badge tone="slate" className="bg-white/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-white/80">
              {CHANNEL_LABELS[content.channel]}
            </Badge>
            <Badge tone="slate" className="bg-white/10 px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] text-white/80">
              {CONTENT_TYPE_LABELS[content.type]}
            </Badge>
          </div>

          <div>
            <h2 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{content.title}</h2>
            <p className="mt-2 text-[13px] font-medium tracking-[0.06em] text-white/50 uppercase">
              {clientName ?? 'Cliente removido'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col justify-center rounded-[20px] bg-white/5 p-4 backdrop-blur-md border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Morte da tarefa (Deadline)</p>
              <p className="mt-1 text-[15px] font-medium">{formatDateTime(content.deadline)}</p>
              <p className="mt-1 text-[12px] text-white/50">{formatRelativeDeadline(content.deadline)}</p>
            </div>
            <div className="flex flex-col justify-center rounded-[20px] bg-white/5 p-4 backdrop-blur-md border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Agendamento Oficial</p>
              <p className="mt-1 text-[15px] font-medium">{content.publishDate ? formatDateTime(content.publishDate) : 'Nao agendado'}</p>
              <p className="mt-1 truncate text-[12px] text-white/50">Campanha: {campaignName ?? 'Avulsa'}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[13px] font-semibold text-black transition hover:bg-white/90"
            >
              Editar conteudo
            </button>
            <button
              type="button"
              onClick={onDuplicate}
              className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-transparent px-6 text-[13px] font-semibold text-white transition hover:bg-white/10 hover:border-white/30"
            >
              Duplicar
            </button>
          </div>
        </div>
        
        {/* Subtle Decorative Glows */}
        <div className="pointer-events-none absolute right-0 top-0 h-[200px] w-[200px] -translate-y-1/2 translate-x-1/3 rounded-full bg-white/10 blur-[80px]" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-[150px] w-[150px] translate-y-1/2 -translate-x-1/2 rounded-full bg-white/5 blur-[60px]" />
      </header>

      {/* Main Structural Body */}
      <div className="grid gap-5">
        
        {/* Copywriting Block */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <AlignLeft className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Diretrizes e Textos</h3>
          </div>
          
          <div className="mt-6 space-y-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-text-muted)] opacity-80">Briefing Criativo</p>
              <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-ink)] whitespace-pre-wrap">
                {content.briefing || 'Nenhum briefing extenso preenchido.'}
              </p>
            </div>
            
            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-text-muted)] opacity-80">Legenda Oficial</p>
                <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--color-text-muted)] whitespace-pre-wrap">
                  {content.caption || 'Sem legenda cadastrada.'}
                </p>
              </div>
              <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-text-muted)] opacity-80">Anotacoes Internas</p>
                <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--color-text-muted)] whitespace-pre-wrap">
                  {content.notes || 'Sem observacoes extras.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Mídia e Assets */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <Link2 className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Midias e Referencias</h3>
          </div>
          <div className="mt-6 space-y-3">
            {content.referenceLinks.map((link) => (
              <a
                key={link}
                href={link}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4 transition hover:border-[var(--color-ink)] hover:bg-white"
              >
                <p className="truncate text-[14px] font-medium text-[var(--color-ink)] group-hover:text-[var(--color-accent-ink)]">{link}</p>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-muted)]">Acessar</span>
              </a>
            ))}
            {detailsResources.map((resource) => (
              <button
                key={resource.id}
                type="button"
                onClick={() => void openResource(resource)}
                className="group flex w-full flex-col items-start rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
              >
                <p className="text-[14px] font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent-ink)]">{resource.name}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge tone="slate" className="px-2 py-0.5 text-[9px]">{RESOURCE_KIND_LABELS[resource.kind]}</Badge>
                  <span className="text-[11px] text-[var(--color-text-muted)]">{formatDate(resource.createdAt)} &middot; {getResourceDisplayLocation(resource)}</span>
                </div>
              </button>
            ))}
            {!content.referenceLinks.length && !detailsResources.length ? (
              <div className="flex items-center justify-center rounded-[20px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-soft)] p-8 text-center text-[13px] font-medium text-[var(--color-text-muted)]">
                Nenhuma referencia ou arquivo anexado a este conteudo.
              </div>
            ) : null}
          </div>
        </section>

        {/* Produção */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
                <Zap className="h-4 w-4 text-[var(--color-text-muted)]" />
              </div>
              <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Tarefas Relacionadas</h3>
            </div>
            <Badge tone="slate">{detailsTasks.length}</Badge>
          </div>
          <div className="mt-6 space-y-3">
            {detailsTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 rounded-[20px] border border-[var(--color-border-soft)] bg-white p-5 transition hover:border-[var(--color-ink)]">
                <div className="min-w-0 pr-4">
                  <p className="truncate text-[14px] font-semibold text-[var(--color-ink)]">{task.title}</p>
                  <p className="mt-1 flex items-center gap-2 truncate text-[12px] font-medium text-[var(--color-text-muted)]">
                    <span>{formatDateTime(task.deadline).split(' as')[0]}</span>
                    <span>&bull;</span>
                    <span className="uppercase tracking-[0.06em] opacity-80">{userRecord[task.assigneeId ?? '']?.name ?? 'S/ Responsavel'}</span>
                  </p>
                </div>
                <Badge tone={getTaskTone(task.status)} className="shrink-0">{TASK_STATUS_LABELS[task.status]}</Badge>
              </div>
            ))}
            {!detailsTasks.length ? (
              <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhuma etapa ou tarefa paralela vinculada.</p>
            ) : null}
          </div>
        </section>

        {/* History & Danger Zone */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-gray-50/50 p-6 shadow-sm">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 outline-none">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[var(--color-border-soft)]">
                  <History className="h-4 w-4 text-[var(--color-text-muted)]" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--color-ink)]">Historico e Atividades</h3>
                  <p className="text-[12px] font-medium text-[var(--color-text-muted)]">Clique para revelar os logs deste conteudo.</p>
                </div>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition-transform group-open:rotate-180">
                <ChevronDown className="h-4 w-4" />
              </span>
            </summary>

            <div className="mt-6 space-y-3 border-t border-[var(--color-border-soft)] pt-6">
              {contentActivities.map((activity) => (
                <div key={activity.id} className="relative pl-6 before:absolute before:left-2 before:top-2 before:h-2 before:w-2 before:rounded-full before:bg-[var(--color-border)] after:absolute after:left-[11px] after:top-6 after:h-[calc(100%-12px)] after:w-px after:bg-[var(--color-border-soft)] last:after:hidden">
                  <div className="pb-5">
                    <p className="text-[13px] font-semibold text-[var(--color-ink)]">{activity.title}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-text-muted)]">{activity.description}</p>
                    <span className="mt-1.5 block text-[10px] font-bold uppercase tracking-widest text-[var(--color-text-muted)] opacity-60">
                      {formatDateTime(activity.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
              {!contentActivities.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum log gravado.</p> : null}
            </div>
          </details>
        </section>

        {content.status !== 'archived' ? (
          <div className="flex items-center justify-between gap-4 rounded-[24px] border border-red-200/60 bg-red-50/50 p-6 sm:p-8">
            <div>
              <h3 className="text-[15px] font-semibold text-red-900">Excluir conteudo</h3>
              <p className="mt-1 max-w-sm text-[12px] font-medium leading-relaxed text-red-700/80">
                Esta acao removera este cartao permanentemente da mesa ativa e todas as views de fluxo.
              </p>
            </div>
            <button
              type="button"
              onClick={onArchive}
              data-testid={archiveButtonTestId}
              className="shrink-0 rounded-full bg-red-100 px-5 py-2.5 text-[13px] font-bold text-red-600 outline-none transition hover:bg-red-200"
            >
              Excluir
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
