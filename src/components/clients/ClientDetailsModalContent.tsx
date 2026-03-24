import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, ChevronDown, FileText, Flag, FolderOpen, History, Zap } from 'lucide-react';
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
    <div className="flex flex-col gap-6">
      {/* Premium Header */}
      <header className="relative overflow-hidden rounded-[28px] border border-black/5 bg-[#0a0a0b] p-6 text-white shadow-xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-5">
              {client.avatarUrl ? (
                <img src={client.avatarUrl} alt={client.name} className="h-[80px] w-[80px] rounded-[24px] border border-white/10 object-cover shadow-inner" />
              ) : (
                <div className="flex h-[80px] w-[80px] items-center justify-center rounded-[24px] bg-white/10 text-2xl font-bold border border-white/5">
                  {getInitials(client.name)}
                </div>
              )}
              <div>
                <Badge tone={getStatusTone(client.status)} className="px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]">
                  {CLIENT_STATUS_LABELS[client.status]}
                </Badge>
                <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{client.name}</h2>
                <p className="mt-2 max-w-xl text-[14px] leading-relaxed text-white/50">{client.description}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col justify-center rounded-[20px] bg-white/5 p-4 backdrop-blur-md border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Contato principal</p>
              <p className="mt-1 text-[15px] font-medium">{client.primaryContact}</p>
              <div className="mt-1 flex flex-col gap-0.5 text-[12px] text-white/50">
                <p>{client.email}</p>
                <p>{client.phone}</p>
              </div>
            </div>
            <div className="flex flex-col justify-center rounded-[20px] bg-white/5 p-4 backdrop-blur-md border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Operacao</p>
              <div className="mt-1 flex flex-col gap-0.5 text-[13px] text-white/70">
                <p><strong>Entrada:</strong> {formatDate(client.startDate)}</p>
                <p><strong>Proxima entrega:</strong> {formatDateTime(client.nextDelivery)}</p>
                <p><strong>Quota:</strong> {client.monthlyContentQuota} pecas / mes</p>
                <p className="mt-1 text-[12px] opacity-70">
                  Responsavel: {usersRecord[client.ownerId ?? '']?.name ?? 'Sem responsavel'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[13px] font-semibold text-black transition hover:bg-white/90"
            >
              Editar cliente
            </button>
            {client.status !== 'archived' ? (
              <button
                type="button"
                onClick={onArchive}
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 bg-transparent px-6 text-[13px] font-semibold text-white transition hover:bg-white/10 hover:border-white/30"
              >
                Arquivar
              </button>
            ) : null}
          </div>
        </div>
        
        {/* Subtle Decorative Glows */}
        <div className="pointer-events-none absolute right-0 top-0 h-[250px] w-[250px] -translate-y-1/2 translate-x-1/3 rounded-full bg-white/10 blur-[90px]" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-[200px] w-[200px] translate-y-1/2 -translate-x-1/2 rounded-full bg-white/5 blur-[70px]" />
      </header>

      {/* Main Structural Body */}
      <div className="grid gap-5">
        
        {/* Resumo geral */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <BarChart3 className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Resumo geral</h3>
          </div>
          
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Conteudos</p>
              <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{relatedContents.length}</p>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Campanhas</p>
              <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{relatedCampaigns.length}</p>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Tarefas abertas</p>
              <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">
                {relatedTasks.filter((task) => !['completed', 'canceled'].includes(task.status)).length}
              </p>
            </div>
          </div>
        </section>

        {/* Campanhas vinculadas */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <Flag className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Campanhas vinculadas</h3>
          </div>
          <div className="mt-6 space-y-3">
            {relatedCampaigns.map((campaign) => (
              <Link key={campaign.id} to={`/app/campanhas/${campaign.id}`} className="group block rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 transition hover:border-[var(--color-ink)] hover:bg-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent-ink)]">{campaign.name}</p>
                    <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">{campaign.objective}</p>
                  </div>
                  <Badge tone={campaign.status === 'active' ? 'green' : campaign.status === 'planning' ? 'amber' : 'slate'}>
                    {CAMPAIGN_STATUS_LABELS[campaign.status]}
                  </Badge>
                </div>
              </Link>
            ))}
            {!relatedCampaigns.length ? <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhuma campanha relacionada.</p> : null}
          </div>
        </section>

        {/* Conteúdos */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
                <FileText className="h-4 w-4 text-[var(--color-text-muted)]" />
              </div>
              <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Conteudos vinculados</h3>
            </div>
            <Link to="/app/conteudos" className="text-[13px] font-bold uppercase tracking-widest text-[var(--color-text-muted)] transition hover:text-[var(--color-ink)]">
              Ver todos
            </Link>
          </div>
          <div className="mt-6 space-y-3">
            {relatedContents.slice(0, 4).map((content) => (
              <Link key={content.id} to={`/app/conteudos/${content.id}`} className="group block rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 transition hover:border-[var(--color-ink)] hover:bg-white">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent-ink)]">{content.title}</p>
                    <p className="mt-1 text-[13px] text-[var(--color-text-muted)]">{formatDateTime(content.publishDate ?? content.deadline)}</p>
                  </div>
                  <Badge tone={content.status === 'late' ? 'red' : content.status === 'ready' || content.status === 'published' ? 'green' : 'amber'}>
                    {CONTENT_STATUS_LABELS[content.status]}
                  </Badge>
                </div>
              </Link>
            ))}
            {!relatedContents.length ? <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhum conteudo vinculado a este cliente.</p> : null}
          </div>
        </section>

        {/* Tarefas */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <Zap className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Tarefas ativas</h3>
          </div>
          <div className="mt-6 space-y-3">
            {relatedTasks.slice(0, 5).map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-4 rounded-[20px] border border-[var(--color-border-soft)] bg-white p-5 transition hover:border-[var(--color-ink)]">
                <div className="min-w-0 pr-4">
                  <p className="truncate text-[14px] font-semibold text-[var(--color-ink)]">{task.title}</p>
                  <p className="mt-1 flex items-center gap-2 truncate text-[12px] font-medium text-[var(--color-text-muted)]">
                    <span>{formatDateTime(task.deadline).split(' as')[0]}</span>
                    <span>&bull;</span>
                    <span className="uppercase tracking-[0.06em] opacity-80">{usersRecord[task.assigneeId ?? '']?.name ?? 'S/ Responsavel'}</span>
                  </p>
                </div>
                <Badge tone={task.status === 'late' ? 'red' : task.status === 'completed' ? 'green' : task.status === 'in_progress' ? 'amber' : 'slate'} className="shrink-0">
                  {TASK_STATUS_LABELS[task.status]}
                </Badge>
              </div>
            ))}
            {!relatedTasks.length ? <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhuma tarefa vinculada.</p> : null}
          </div>
        </section>

        {/* Files */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center gap-3 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
              <FolderOpen className="h-4 w-4 text-[var(--color-text-muted)]" />
            </div>
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Arquivos e anotacoes base</h3>
          </div>
          <div className="mt-6 space-y-5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-text-muted)] opacity-80">Observacoes Cadastradas</p>
              <p className="mt-3 text-[14px] leading-relaxed text-[var(--color-ink)] whitespace-pre-wrap">
                {client.notes || 'Sem observacoes internas cadastradas.'}
              </p>
            </div>
            <div className="space-y-3 pt-4 border-t border-[var(--color-border-soft)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-text-muted)] opacity-80 mb-2">Materiais do Cliente</p>
              {relatedResources.map((resource) => (
                <button
                  key={resource.id}
                  type="button"
                  onClick={() => void openResource(resource)}
                  className="group flex w-full flex-col items-start rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 text-left transition hover:border-[var(--color-ink)] hover:bg-white"
                >
                  <p className="text-[14px] font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-accent-ink)]">{resource.name}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge tone="slate" className="px-2 py-0.5 text-[9px]">{RESOURCE_KIND_LABELS[resource.kind]}</Badge>
                    <Badge tone="slate" className="bg-transparent border border-[var(--color-border-soft)] px-2 py-0.5 text-[9px]">{RESOURCE_CATEGORY_LABELS[resource.category]}</Badge>
                    <span className="text-[11px] text-[var(--color-text-muted)] ml-1">{formatDate(resource.createdAt)} &middot; {getResourceDisplayLocation(resource)}</span>
                  </div>
                </button>
              ))}
              {!relatedResources.length ? <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhum material anexado ao cliente.</p> : null}
            </div>
          </div>
        </section>

        {/* History */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-gray-50/50 p-6 shadow-sm">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 outline-none">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[var(--color-border-soft)]">
                  <History className="h-4 w-4 text-[var(--color-text-muted)]" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--color-ink)]">Historico e Atividades</h3>
                  <p className="text-[12px] font-medium text-[var(--color-text-muted)]">Clique para revelar os logs deste cliente.</p>
                </div>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition-transform group-open:rotate-180">
                <ChevronDown className="h-4 w-4" />
              </span>
            </summary>

            <div className="mt-6 space-y-3 border-t border-[var(--color-border-soft)] pt-6">
              {clientActivities.map((activity) => (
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
              {!clientActivities.length ? <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhum log gravado.</p> : null}
            </div>
          </details>
        </section>
      </div>
    </div>
  );
}
