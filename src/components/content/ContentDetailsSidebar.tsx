import React from 'react';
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
}: ContentDetailsSidebarProps) {
  const { openResource } = useAppContext();

  return (
    <div className="space-y-5">
      <Card className="bg-[var(--color-ink)] text-white">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={getStatusTone(content.status)}>{CONTENT_STATUS_LABELS[content.status]}</Badge>
            <Badge tone="slate">{CHANNEL_LABELS[content.channel]}</Badge>
            <Badge tone="slate">{CONTENT_TYPE_LABELS[content.type]}</Badge>
          </div>

          <div>
            <h2 className="text-3xl font-medium">{content.title}</h2>
            <p className="mt-2 text-sm text-white/70">{clientName ?? 'Cliente removido'}</p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-[22px] bg-white/6 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Prazo</p>
              <p className="mt-2 text-lg font-medium">{formatDateTime(content.deadline)}</p>
              <p className="mt-1 text-sm text-white/65">{formatRelativeDeadline(content.deadline)}</p>
            </div>
            <div className="rounded-[22px] bg-white/6 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Publicação</p>
              <p className="mt-2 text-lg font-medium">{formatDateTime(content.publishDate)}</p>
              <p className="mt-1 text-sm text-white/65">Campanha: {campaignName ?? 'Sem campanha'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
            >
              Editar conteúdo
            </button>
            <button
              type="button"
              onClick={onDuplicate}
              className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
            >
              Duplicar
            </button>
            {content.status !== 'archived' ? (
              <button
                type="button"
                onClick={onArchive}
                className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Arquivar
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Briefing</h3>
        <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">{content.briefing}</p>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Legenda e observações</h3>
        <div className="mt-4 space-y-4">
          <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Legenda</p>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{content.caption || 'Sem legenda preenchida.'}</p>
          </div>
          <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Observações</p>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{content.notes || 'Sem observações internas.'}</p>
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Referências e anexos</h3>
        <div className="mt-4 space-y-3">
          {content.referenceLinks.map((link) => (
            <a key={link} href={link} target="_blank" rel="noreferrer" className="block rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 transition hover:border-[var(--color-ink)] hover:bg-white">
              <p className="font-medium text-[var(--color-ink)]">{link}</p>
            </a>
          ))}
          {detailsResources.map((resource) => (
            <button
              key={resource.id}
              type="button"
              onClick={() => void openResource(resource)}
              className="block w-full rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
            >
              <p className="font-medium text-[var(--color-ink)]">{resource.name}</p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {RESOURCE_KIND_LABELS[resource.kind]} | {RESOURCE_CATEGORY_LABELS[resource.category]} | {formatDate(resource.createdAt)} |{' '}
                {getResourceDisplayLocation(resource)}
              </p>
            </button>
          ))}
          {!content.referenceLinks.length && !detailsResources.length ? (
            <p className="text-sm text-[var(--color-text-muted)]">Nenhum link ou anexo registrado.</p>
          ) : null}
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Tarefas relacionadas</h3>
        <div className="mt-4 space-y-3">
          {detailsTasks.map((task) => (
            <div key={task.id} className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{task.title}</p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    Prazo {formatDateTime(task.deadline)} | {userRecord[task.assigneeId ?? '']?.name ?? 'Sem responsável'}
                  </p>
                </div>
                <Badge tone={getTaskTone(task.status)}>{TASK_STATUS_LABELS[task.status]}</Badge>
              </div>
            </div>
          ))}
          {!detailsTasks.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhuma tarefa vinculada.</p> : null}
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Histórico do conteúdo</h3>
        <div className="mt-4 space-y-3">
          {contentActivities.map((activity) => (
            <div key={activity.id} className="rounded-[22px] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{activity.title}</p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">{activity.description}</p>
                </div>
                <span className="text-xs text-[var(--color-text-muted)]">{formatDateTime(activity.createdAt)}</span>
              </div>
            </div>
          ))}
          {!contentActivities.length ? <p className="text-sm text-[var(--color-text-muted)]">Sem histórico registrado para este conteúdo.</p> : null}
        </div>
      </Card>
    </div>
  );
}
