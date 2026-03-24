import React, { useMemo, useState } from 'react';
import { CalendarDays, FolderKanban, Plus, Search } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CampaignDetailsModalContent } from '../components/campaigns/CampaignDetailsModalContent';
import { Activity, Campaign, Content, Task } from '../types';
import { CampaignForm } from '../components/forms/CampaignForm';
import { ContentForm } from '../components/forms/ContentForm';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useAppContext } from '../context/AppContext';
import { CAMPAIGN_STATUS_LABELS, CONTENT_STATUS_LABELS, formatDate, formatDateTime } from '../utils/format';
import { buildRecord, getActivitiesForEntity, getRelatedTasks, sortByDateAsc, sortByDateDesc } from '../utils/workspace';

function getStatusTone(status: Campaign['status']): 'slate' | 'amber' | 'green' {
  if (status === 'active' || status === 'completed') return 'green';
  if (status === 'planning') return 'amber';
  return 'slate';
}

type CampaignModalState = { mode: 'create' } | { mode: 'edit'; campaignId: string } | null;

export default function Campanhas() {
  const { campaignId } = useParams();
  const navigate = useNavigate();
  const { state, addCampaign, addContent, updateCampaign, archiveCampaign } = useAppContext();

  const [query, setQuery] = useState('');
  const [clientFilter, setClientFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | Campaign['status']>('all');
  const [periodFilter, setPeriodFilter] = useState<'all' | 'current' | 'future' | 'completed'>('all');
  const [modalMode, setModalMode] = useState<CampaignModalState>(null);
  const [isContentModalOpen, setIsContentModalOpen] = useState(false);

  const selectedCampaign = state.campaigns.find((campaign) => campaign.id === campaignId);
  const editingCampaign =
    modalMode?.mode === 'edit'
      ? state.campaigns.find((campaign) => campaign.id === modalMode.campaignId)
      : undefined;
  const clientRecord = useMemo(() => buildRecord(state.clients), [state.clients]);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);

  const filteredCampaigns = useMemo(() => {
    const now = new Date();
    return sortByDateAsc<Campaign>(
      state.campaigns.filter((campaign) => {
        const matchesQuery =
          !query.trim() ||
          `${campaign.name} ${campaign.description} ${campaign.objective}`.toLowerCase().includes(query.toLowerCase());
        const matchesClient = clientFilter === 'all' || campaign.clientId === clientFilter;
        const matchesStatus = statusFilter === 'all' || campaign.status === statusFilter;
        const startDate = new Date(campaign.startDate);
        const endDate = new Date(campaign.endDate);
        const matchesPeriod =
          periodFilter === 'all' ||
          (periodFilter === 'current' && startDate <= now && endDate >= now) ||
          (periodFilter === 'future' && startDate > now) ||
          (periodFilter === 'completed' && campaign.status === 'completed');
        return matchesQuery && matchesClient && matchesStatus && matchesPeriod;
      }),
      (campaign) => campaign.startDate,
    );
  }, [clientFilter, periodFilter, query, state.campaigns, statusFilter]);

  const activeTotal = state.campaigns.filter((campaign) => campaign.status === 'active').length;
  const planningTotal = state.campaigns.filter((campaign) => campaign.status === 'planning').length;
  const archivedTotal = state.campaigns.filter((campaign) => campaign.status === 'archived').length;

  const campaignContents = selectedCampaign
    ? sortByDateAsc<Content>(
        state.contents.filter((content) => content.campaignId === selectedCampaign.id && content.status !== 'archived'),
        (content) => content.publishDate ?? content.deadline,
      )
    : [];
  const campaignTasks = selectedCampaign ? sortByDateAsc<Task>(getRelatedTasks(state.tasks, selectedCampaign.id, 'campaign'), (task) => task.deadline) : [];
  const campaignActivities = selectedCampaign
    ? sortByDateDesc<Activity>(getActivitiesForEntity(state.activities, 'campaign', selectedCampaign.id), (activity) => activity.createdAt)
    : [];

  const visibleCampaigns = useMemo(
    () => sortByDateAsc<Campaign>(state.campaigns.filter((campaign) => campaign.status !== 'archived'), (campaign) => campaign.startDate),
    [state.campaigns],
  );

  const openCampaign = (nextCampaignId: string) => navigate(`/app/campanhas/${nextCampaignId}`);

  const closeCampaignModal = () => {
    setIsContentModalOpen(false);
    navigate('/app/campanhas');
  };

  const openCampaignEditor = (nextCampaignId: string) => {
    setModalMode({ mode: 'edit', campaignId: nextCampaignId });
  };

  const handleEditSelectedCampaign = () => {
    if (!selectedCampaign) return;
    openCampaignEditor(selectedCampaign.id);
    closeCampaignModal();
  };

  const handleArchiveSelectedCampaign = () => {
    if (!selectedCampaign) return;
    archiveCampaign(selectedCampaign.id);
    closeCampaignModal();
  };

  const handleOpenContentModal = () => {
    if (!selectedCampaign) return;
    setIsContentModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className={selectedCampaign ? 'grid items-start gap-4 xl:grid-cols-[minmax(0,1.15fr)_380px]' : 'grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]'}>
        <div className="space-y-4">
          <OperationalHero
            eyebrow="Roadmap de campanhas"
            title="Campanhas"
            description="Visualize janelas ativas, planejamentos futuros e ciclos encerrados em uma leitura temporal, sem cair em um layout de cards genérico."
            action={
              <button
                type="button"
                onClick={() => setModalMode({ mode: 'create' })}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
              >
                <Plus className="h-4 w-4" />
                Nova campanha
              </button>
            }
            metrics={[
              {
                label: 'Ativas',
                value: activeTotal,
                description: 'Campanhas em janela de publicação ou captação de tração.',
              },
              {
                label: 'Planejamento',
                value: planningTotal,
                description: 'Kickoff, pauta, conceito e assets em preparação.',
                tone: 'accent',
              },
              {
                label: 'Arquivadas',
                value: archivedTotal,
                description: 'Ciclos encerrados e retirados da rotina corrente.',
              },
            ]}
            sectionClassName="gap-0 xl:grid-cols-1"
            heroClassName="p-7"
          />

          <div className="space-y-5">
          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_180px_180px_180px]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por nome, descrição ou objetivo"
                  className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-ink)]"
                />
              </label>
              <select value={clientFilter} onChange={(event) => setClientFilter(event.target.value)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="all">Todos os clientes</option>
                {state.clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="all">Todos os status</option>
                {Object.entries(CAMPAIGN_STATUS_LABELS).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
              <select value={periodFilter} onChange={(event) => setPeriodFilter(event.target.value as typeof periodFilter)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="all">Todos os períodos</option>
                <option value="current">Em andamento</option>
                <option value="future">Futuras</option>
                <option value="completed">Concluídas</option>
              </select>
            </div>
          </div>

          {filteredCampaigns.length ? (
            <div className="space-y-4">
              {filteredCampaigns.map((campaign) => {
                const linkedContents = state.contents.filter((content) => content.campaignId === campaign.id && content.status !== 'archived');
                return (
                  <div key={campaign.id} className="group relative overflow-hidden rounded-[28px] border border-[var(--color-border-soft)] bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-[var(--color-ink)] hover:shadow-lg">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:gap-8">
                      <div className="flex w-full min-w-[140px] shrink-0 flex-col justify-center rounded-[20px] bg-[var(--color-surface-soft)]/50 p-4 text-center border border-[var(--color-border-soft)]/50 lg:w-[150px]">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-text-muted)] opacity-80">Período</p>
                        <p className="mt-2.5 font-semibold text-[13px] text-[var(--color-ink)]">{formatDate(campaign.startDate)}</p>
                        <div className="my-1.5 flex justify-center">
                           <div className="h-4 w-px bg-[var(--color-border-soft)]" />
                        </div>
                        <p className="font-semibold text-[13px] text-[var(--color-ink)]">{formatDate(campaign.endDate)}</p>
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-xl font-semibold tracking-tight text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent-ink)]">{campaign.name}</h3>
                          <Badge tone={getStatusTone(campaign.status)}>{CAMPAIGN_STATUS_LABELS[campaign.status]}</Badge>
                        </div>
                        <p className="mt-2 text-[13px] font-medium text-[var(--color-ink)] opacity-70">{clientRecord[campaign.clientId]?.name ?? 'Cliente removido'}</p>
                        <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-[var(--color-text-muted)]">{campaign.description || 'Sem descrição cadastrada.'}</p>
                      </div>

                      <div className="flex w-full shrink-0 flex-col gap-4 border-t border-dashed border-[var(--color-border)] pt-5 lg:w-[240px] lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-70">Objetivo</p>
                          <p className="mt-1 line-clamp-2 text-[13px] font-medium text-[var(--color-ink)] leading-snug">{campaign.objective || 'Não definido'}</p>
                        </div>
                        <div className="flex items-end justify-between gap-4">
                           <div>
                             <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)] opacity-70">Responsável</p>
                             <p className="mt-1 text-[13px] font-medium text-[var(--color-ink)]">{userRecord[campaign.assigneeId ?? '']?.name ?? 'Sem responsável'}</p>
                           </div>
                           <div className="text-right">
                             <span className="inline-flex h-6 items-center rounded-full bg-[var(--color-surface-soft)] px-2.5 text-[11px] font-bold text-[var(--color-text-muted)]">
                               {linkedContents.length} conteúdos
                             </span>
                           </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 lg:flex-col lg:items-end">
                        <button type="button" onClick={() => openCampaign(campaign.id)} className="w-full rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-black lg:w-auto">
                          Abrir
                        </button>
                        <button
                          type="button"
                          onClick={() => openCampaignEditor(campaign.id)}
                          className="w-full rounded-full border border-[var(--color-border)] bg-transparent px-5 py-2.5 text-[13px] font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)] lg:w-auto"
                        >
                          Editar
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="Nenhuma campanha encontrada"
              description="Crie campanhas para agrupar conteúdos por tema, período ou objetivo operacional."
              action={
                <button type="button" onClick={() => setModalMode({ mode: 'create' })} className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black">
                  Criar campanha
                </button>
              }
            />
          )}
        </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Janelas abertas</h2>
              <FolderKanban className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
            <div className="mt-4 space-y-3">
              {visibleCampaigns.slice(0, 4).map((campaign) => (
                  <button
                    key={campaign.id}
                    type="button"
                    onClick={() => openCampaign(campaign.id)}
                    className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface-soft)] px-4 py-3 text-left transition hover:bg-[var(--color-surface-soft)]"
                  >
                  <div>
                    <p className="font-medium text-[var(--color-ink)]">{campaign.name}</p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">
                      {formatDate(campaign.startDate)} - {formatDate(campaign.endDate)}
                    </p>
                  </div>
                  <Badge tone={getStatusTone(campaign.status)}>{CAMPAIGN_STATUS_LABELS[campaign.status]}</Badge>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] p-6 shadow-[0_18px_44px_rgba(173,130,43,0.12)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-[var(--color-accent-strong)]">Agenda futura</h2>
              <CalendarDays className="h-5 w-5 text-[var(--color-accent-icon)]" />
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--color-accent-ink)]">
              {planningTotal} campanhas estão na fila de kickoff ou em preparação de pauta, conceito e assets.
            </p>
          </div>

          {selectedCampaign ? (
            <div className="space-y-5">
            <Card className="bg-[var(--color-ink)] text-white">
              <div className="flex flex-col gap-4">
                <Badge tone={getStatusTone(selectedCampaign.status)}>{CAMPAIGN_STATUS_LABELS[selectedCampaign.status]}</Badge>
                <div>
                  <h2 className="text-3xl font-medium">{selectedCampaign.name}</h2>
                  <p className="mt-2 text-sm text-white/70">{clientRecord[selectedCampaign.clientId]?.name ?? 'Cliente removido'}</p>
                </div>
                <p className="text-sm leading-6 text-white/72">{selectedCampaign.description || 'Sem descrição interna.'}</p>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-[22px] bg-white/6 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Objetivo</p>
                    <p className="mt-2 text-sm leading-6 text-white/75">{selectedCampaign.objective || 'Não definido'}</p>
                  </div>
                  <div className="rounded-[22px] bg-white/6 p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Período</p>
                    <p className="mt-2 text-sm text-white/75">{formatDateTime(selectedCampaign.startDate)} - {formatDateTime(selectedCampaign.endDate)}</p>
                    <p className="mt-1 text-sm text-white/75">Responsável: {userRecord[selectedCampaign.assigneeId ?? '']?.name ?? 'Sem responsável'}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button type="button" onClick={handleEditSelectedCampaign} className="rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90">
                    Editar campanha
                  </button>
                  {selectedCampaign.status !== 'archived' ? (
                    <button type="button" onClick={handleArchiveSelectedCampaign} className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10">
                      Arquivar
                    </button>
                  ) : null}
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Resumo da campanha</h3>
              <div className="mt-5 grid gap-3 md:grid-cols-3">
                <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Conteúdos</p>
                  <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{campaignContents.length}</p>
                </div>
                <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Tarefas</p>
                  <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{campaignTasks.length}</p>
                </div>
                <div className="rounded-[22px] bg-[var(--color-surface-soft)] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Publicados</p>
                  <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{campaignContents.filter((content) => content.status === 'published').length}</p>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Conteúdos da campanha</h3>
              <div className="mt-4 space-y-3">
                {campaignContents.map((content) => (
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
                {!campaignContents.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum conteúdo vinculado a esta campanha.</p> : null}
              </div>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Calendário relacionado</h3>
              <div className="mt-4 space-y-3">
                {campaignContents.slice(0, 5).map((content) => (
                  <div key={content.id} className="rounded-[22px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold text-[var(--color-ink)]">{content.title}</p>
                        <p className="mt-1 text-sm text-[var(--color-text-muted)]">Publicação {formatDateTime(content.publishDate)}</p>
                      </div>
                      <span className="text-xs text-[var(--color-text-muted)]">{clientRecord[selectedCampaign.clientId]?.name ?? '--'}</span>
                    </div>
                  </div>
                ))}
                {!campaignContents.length ? <p className="text-sm text-[var(--color-text-muted)]">Sem itens para mostrar no calendário da campanha.</p> : null}
              </div>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Histórico e observações</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{selectedCampaign.notes || 'Sem observações internas.'}</p>
              <div className="mt-4 space-y-3">
                {campaignActivities.map((activity) => (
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
                {!campaignActivities.length ? <p className="text-sm text-[var(--color-text-muted)]">Sem histórico registrado para esta campanha.</p> : null}
              </div>
            </Card>
            </div>
          ) : (
            <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Clientes com mais campanhas</h2>
              <div className="mt-4 space-y-3">
                {Object.entries(
                  state.campaigns.reduce<Record<string, number>>((accumulator, campaign) => {
                    if (campaign.status === 'archived') return accumulator;
                    accumulator[campaign.clientId] = (accumulator[campaign.clientId] ?? 0) + 1;
                    return accumulator;
                  }, {}),
                )
                  .sort((left, right) => Number(right[1]) - Number(left[1]))
                  .slice(0, 4)
                  .map(([clientId, total]) => (
                    <div key={clientId} className="flex items-center justify-between rounded-[22px] bg-[var(--color-surface-soft)] px-4 py-3 text-sm">
                      <span className="font-medium text-[var(--color-ink)]">{clientRecord[clientId]?.name ?? 'Cliente removido'}</span>
                      <span className="text-[var(--color-text-muted)]">{total}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={Boolean(selectedCampaign)}
        title={selectedCampaign?.name ?? 'Campanha'}
        description="Acompanhe objetivo, periodo, entregas e historico da campanha sem sair da listagem."
        onClose={closeCampaignModal}
        size="xl"
      >
        {selectedCampaign ? (
          <CampaignDetailsModalContent
            campaign={selectedCampaign}
            clientName={clientRecord[selectedCampaign.clientId]?.name ?? 'Cliente removido'}
            responsibleName={userRecord[selectedCampaign.assigneeId ?? '']?.name ?? 'Sem responsavel'}
            relatedContents={campaignContents}
            relatedTasks={campaignTasks}
            campaignActivities={campaignActivities}
            onCreateContent={handleOpenContentModal}
            onEdit={handleEditSelectedCampaign}
            onArchive={handleArchiveSelectedCampaign}
          />
        ) : null}
      </Modal>

      <Modal
        open={Boolean(selectedCampaign) && isContentModalOpen}
        title={selectedCampaign ? `Novo conteudo em ${selectedCampaign.name}` : 'Novo conteudo'}
        description="Crie um conteudo ja vinculado a esta campanha sem sair do contexto dela."
        onClose={() => setIsContentModalOpen(false)}
        size="xl"
      >
        {selectedCampaign ? (
          <ContentForm
            presetValues={{
              clientId: selectedCampaign.clientId,
              campaignId: selectedCampaign.id,
              assigneeId: selectedCampaign.assigneeId,
              status: 'planned',
            }}
            users={state.users}
            clients={state.clients.filter((client) => client.status !== 'archived')}
            campaigns={state.campaigns.filter((campaign) => campaign.status !== 'archived')}
            onCancel={() => setIsContentModalOpen(false)}
            onSubmit={async (values) => {
              const nextId = addContent(values);
              if (!nextId) return;
              setIsContentModalOpen(false);
            }}
          />
        ) : null}
      </Modal>

      <Modal
        open={modalMode !== null}
        title={modalMode?.mode === 'create' ? 'Nova campanha' : `Editar ${editingCampaign?.name ?? 'campanha'}`}
        description="Agrupe entregas relacionadas por cliente, objetivo e período para ganhar previsibilidade no planejamento."
        onClose={() => setModalMode(null)}
      >
        <CampaignForm
          initialValues={modalMode?.mode === 'edit' ? editingCampaign : undefined}
          clients={state.clients.filter((client) => client.status !== 'archived')}
          users={state.users}
          onCancel={() => setModalMode(null)}
          onSubmit={async (values) => {
            if (modalMode?.mode === 'edit' && editingCampaign) {
              updateCampaign(editingCampaign.id, values);
            } else {
              const nextId = addCampaign(values);
              navigate(`/app/campanhas/${nextId}`);
            }
            setModalMode(null);
          }}
        />
      </Modal>
    </div>
  );
}

