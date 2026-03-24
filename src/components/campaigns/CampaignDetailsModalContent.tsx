import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, ChevronDown, FileText, History } from 'lucide-react';
import { Activity, Campaign, Content, Task } from '../../types';
import { CAMPAIGN_STATUS_LABELS, CONTENT_STATUS_LABELS, formatDateTime } from '../../utils/format';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

type CampaignDetailsModalContentProps = {
  campaign: Campaign;
  clientName: string;
  responsibleName: string;
  relatedContents: Content[];
  relatedTasks: Task[];
  campaignActivities: Activity[];
  onCreateContent: () => void;
  onEdit: () => void;
  onArchive: () => void;
};

function getStatusTone(status: Campaign['status']): 'slate' | 'amber' | 'green' {
  if (status === 'active' || status === 'completed') return 'green';
  if (status === 'planning') return 'amber';
  return 'slate';
}

export function CampaignDetailsModalContent({
  campaign,
  clientName,
  responsibleName,
  relatedContents,
  relatedTasks,
  campaignActivities,
  onCreateContent,
  onEdit,
  onArchive,
}: CampaignDetailsModalContentProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Premium Header */}
      <header className="relative overflow-hidden rounded-[28px] border border-black/5 bg-[#0a0a0b] p-6 text-white shadow-xl sm:p-8">
        <div className="relative z-10 flex flex-col gap-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Badge tone={getStatusTone(campaign.status)} className="px-2.5 py-1 text-[10px] uppercase tracking-[0.12em]">
                {CAMPAIGN_STATUS_LABELS[campaign.status]}
              </Badge>
              <h2 className="mt-3 text-2xl font-semibold leading-tight tracking-tight sm:text-3xl">{campaign.name}</h2>
              <p className="mt-2 text-[13px] font-medium tracking-[0.06em] text-white/50 uppercase">Cliente: {clientName}</p>
            </div>
          </div>
          <p className="max-w-xl text-[14px] leading-relaxed text-white/70">{campaign.description || 'Sem descricao interna preenchida.'}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col justify-center rounded-[20px] bg-white/5 p-4 backdrop-blur-md border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Objetivo</p>
              <p className="mt-1 flex-1 text-[14px] font-medium leading-relaxed">{campaign.objective || 'Nao definido'}</p>
            </div>
            <div className="flex flex-col justify-center rounded-[20px] bg-white/5 p-4 backdrop-blur-md border border-white/5">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/40">Periodo Oficial</p>
              <p className="mt-1 text-[13px] font-medium">
                {formatDateTime(campaign.startDate).split(' as')[0]} as {formatDateTime(campaign.endDate).split(' as')[0]}
              </p>
              <div className="mt-1 text-[12px] text-white/50">
                <p>Responsavel: {responsibleName}</p>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onCreateContent}
              className="inline-flex h-11 items-center justify-center rounded-full bg-[var(--color-accent)] px-6 text-[13px] font-semibold text-black transition hover:opacity-90"
            >
              Novo conteudo
            </button>
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-[13px] font-semibold text-black transition hover:bg-white/90"
            >
              Editar campanha
            </button>
            {campaign.status !== 'archived' ? (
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
        <div className="pointer-events-none absolute right-0 top-0 h-[250px] w-[250px] -translate-y-1/2 translate-x-1/3 rounded-full bg-[var(--color-accent)]/10 blur-[90px]" />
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
            <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Resumo da campanha</h3>
          </div>
          
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Conteudos</p>
              <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{relatedContents.length}</p>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Tarefas</p>
              <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{relatedTasks.length}</p>
            </div>
            <div className="rounded-[20px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]/50 p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-80">Publicados</p>
              <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">
                {relatedContents.filter((content) => content.status === 'published').length}
              </p>
            </div>
          </div>
        </section>

        {/* Conteúdos e Calendário */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-white p-6 sm:p-8 shadow-[0_2px_8px_rgba(0,0,0,0.02)] transition-shadow hover:shadow-[0_8px_24px_rgba(33,33,33,0.06)]">
          <div className="flex items-center justify-between gap-4 pb-6 border-b border-dashed border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-surface-soft)]">
                <FileText className="h-4 w-4 text-[var(--color-text-muted)]" />
              </div>
              <h3 className="text-[17px] font-semibold tracking-tight text-[var(--color-ink)]">Conteudos vinculados</h3>
            </div>
          </div>
          <div className="mt-6 space-y-3">
            {relatedContents.map((content) => (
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
            {!relatedContents.length ? <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhum conteudo vinculado a esta campanha.</p> : null}
          </div>
        </section>

        {/* Historico */}
        <section className="rounded-[28px] border border-[var(--color-border)] bg-gray-50/50 p-6 shadow-sm">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 outline-none">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white border border-[var(--color-border-soft)]">
                  <History className="h-4 w-4 text-[var(--color-text-muted)]" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--color-ink)]">Historico e observacoes internas</h3>
                  <p className="text-[12px] font-medium text-[var(--color-text-muted)]">Clique para revelar os logs desta campanha.</p>
                </div>
              </div>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-white text-[var(--color-text-muted)] transition-transform group-open:rotate-180">
                <ChevronDown className="h-4 w-4" />
              </span>
            </summary>

            <div className="mt-6 space-y-5 border-t border-[var(--color-border-soft)] pt-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-text-muted)] opacity-80">Observacoes</p>
                <p className="mt-3 text-[13px] leading-relaxed text-[var(--color-ink)] whitespace-pre-wrap">
                  {campaign.notes || 'Sem observacoes internas'}
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-[var(--color-border-soft)]">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--color-text-muted)] opacity-80 mb-2">Logs de Alteracoes</p>

                {campaignActivities.map((activity) => (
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
                {!campaignActivities.length ? <p className="text-[13px] font-medium text-[var(--color-text-muted)]">Nenhum log gravado.</p> : null}
              </div>
            </div>
          </details>
        </section>
      </div>
    </div>
  );
}
