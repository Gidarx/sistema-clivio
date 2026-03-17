import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Campaign, Client, Content, Resource, Task, User } from '../../types';
import { getResourceDisplayLocation } from '../../data/supabase/resourceStorage';
import { useAppContext } from '../../context/AppContext';
import {
  CAMPAIGN_STATUS_LABELS,
  CLIENT_STATUS_LABELS,
  CONTENT_STATUS_LABELS,
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_KIND_LABELS,
  TASK_STATUS_LABELS,
  formatDate,
  formatDateTime,
  getInitials,
} from '../../utils/format';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

type ClientDetailsModalContentProps = {
  client: Client;
  usersRecord: Record<string, User>;
  relatedContents: Content[];
  relatedCampaigns: Campaign[];
  relatedTasks: Task[];
  relatedResources: Resource[];
  clientActivities: Activity[];
  onEdit: () => void;
  onArchive: () => void;
};

function getStatusTone(status: Client['status']): 'slate' | 'amber' | 'green' {
  if (status === 'active') return 'green';
  if (status === 'onboarding') return 'amber';
  if (status === 'paused' || status === 'archived') return 'slate';
  return 'slate';
}

export function ClientDetailsModalContent({
  client,
  usersRecord,
  relatedContents,
  relatedCampaigns,
  relatedTasks,
  relatedResources,
  clientActivities,
  onEdit,
  onArchive,
}: ClientDetailsModalContentProps) {
  const { openResource } = useAppContext();

  return (
    <div className="space-y-5">
      <Card className="overflow-hidden bg-[var(--color-ink)] text-white">
        <div className="flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              {client.avatarUrl ? (
                <img src={client.avatarUrl} alt={client.name} className="h-[72px] w-[72px] rounded-[24px] border border-white/10 object-cover" />
              ) : (
                <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[24px] bg-white/10 text-lg font-semibold">
                  {getInitials(client.name)}
                </div>
              )}
              <div>
                <Badge tone={getStatusTone(client.status)}>{CLIENT_STATUS_LABELS[client.status]}</Badge>
                <h2 className="mt-3 text-3xl font-medium">{client.name}</h2>
                <p className="mt-2 max-w-xl text-sm text-white/70">{client.description}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-[22px] bg-white/6 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Contato principal</p>
              <p className="mt-2 text-lg font-medium">{client.primaryContact}</p>
              <p className="mt-1 text-sm text-white/65">{client.email}</p>
              <p className="mt-1 text-sm text-white/65">{client.phone}</p>
            </div>
            <div className="rounded-[22px] bg-white/6 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">Operação</p>
              <p className="mt-2 text-sm text-white/70">Entrada: {formatDate(client.startDate)}</p>
              <p className="mt-1 text-sm text-white/70">Próxima entrega: {formatDateTime(client.nextDelivery)}</p>
              <p className="mt-1 text-sm text-white/70">Quota mensal: {client.monthlyContentQuota} peças</p>
              <p className="mt-1 text-sm text-white/70">Responsável: {usersRecord[client.ownerId ?? '']?.name ?? 'Sem responsável'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onEdit}
              className="rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
            >
              Editar cliente
            </button>
            {client.status !== 'archived' ? (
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
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Resumo geral</h3>
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Conteúdos</p>
            <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{relatedContents.length}</p>
          </div>
          <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Campanhas</p>
            <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{relatedCampaigns.length}</p>
          </div>
          <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Tarefas abertas</p>
            <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">
              {relatedTasks.filter((task) => !['completed', 'canceled'].includes(task.status)).length}
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 className="text-xl font-medium text-[var(--color-ink)]">Conteúdos vinculados</h3>
          <Link to="/app/conteudos" className="text-sm font-medium text-[var(--color-text-muted)] transition hover:text-[var(--color-ink)]">
            Ver todos
          </Link>
        </div>
        <div className="space-y-3">
          {relatedContents.slice(0, 4).map((content) => (
            <Link key={content.id} to={`/app/conteudos/${content.id}`} className="block rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 transition hover:border-[var(--color-ink)] hover:bg-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{content.title}</p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">{formatDateTime(content.publishDate ?? content.deadline)}</p>
                </div>
                <Badge tone={content.status === 'late' ? 'red' : content.status === 'ready' || content.status === 'published' ? 'green' : 'amber'}>
                  {CONTENT_STATUS_LABELS[content.status]}
                </Badge>
              </div>
            </Link>
          ))}
          {!relatedContents.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum conteúdo vinculado a este cliente.</p> : null}
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Campanhas vinculadas</h3>
        <div className="mt-4 space-y-3">
          {relatedCampaigns.map((campaign) => (
            <Link key={campaign.id} to={`/app/campanhas/${campaign.id}`} className="block rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 transition hover:border-[var(--color-ink)] hover:bg-white">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{campaign.name}</p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">{campaign.objective}</p>
                </div>
                <Badge tone={campaign.status === 'active' ? 'green' : campaign.status === 'planning' ? 'amber' : 'slate'}>
                  {CAMPAIGN_STATUS_LABELS[campaign.status]}
                </Badge>
              </div>
            </Link>
          ))}
          {!relatedCampaigns.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhuma campanha relacionada.</p> : null}
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Tarefas vinculadas</h3>
        <div className="mt-4 space-y-3">
          {relatedTasks.slice(0, 5).map((task) => (
            <div key={task.id} className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{task.title}</p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Prazo {formatDateTime(task.deadline)} | {usersRecord[task.assigneeId ?? '']?.name ?? 'Sem responsável'}</p>
                </div>
                <Badge tone={task.status === 'late' ? 'red' : task.status === 'completed' ? 'green' : task.status === 'in_progress' ? 'amber' : 'slate'}>
                  {TASK_STATUS_LABELS[task.status]}
                </Badge>
              </div>
            </div>
          ))}
          {!relatedTasks.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhuma tarefa vinculada.</p> : null}
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Arquivos, referências e observações</h3>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{client.notes || 'Sem observações internas registradas.'}</p>
        <div className="mt-5 space-y-3">
          {relatedResources.map((resource) => (
            <button
              key={resource.id}
              type="button"
              onClick={() => void openResource(resource)}
              className="block w-full rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">{resource.name}</p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    {RESOURCE_KIND_LABELS[resource.kind]} | {formatDate(resource.createdAt)} | {getResourceDisplayLocation(resource)}
                  </p>
                </div>
                <span className="text-xs text-[var(--color-text-muted)]">{RESOURCE_CATEGORY_LABELS[resource.category]}</span>
              </div>
            </button>
          ))}
          {!relatedResources.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum material anexado diretamente ao cliente.</p> : null}
        </div>
      </Card>

      <Card>
        <h3 className="text-xl font-medium text-[var(--color-ink)]">Histórico de atividades</h3>
        <div className="mt-4 space-y-3">
          {clientActivities.map((activity) => (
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
          {!clientActivities.length ? <p className="text-sm text-[var(--color-text-muted)]">Ainda não há movimentações registradas para este cliente.</p> : null}
        </div>
      </Card>
    </div>
  );
}
