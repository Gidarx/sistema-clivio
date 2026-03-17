import React, { useMemo, useState } from 'react';
import { ArrowRight, BriefcaseBusiness, CalendarClock, Plus, Search, Sparkles, Users2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Campaign, Client, Content, Task } from '../types';
import { ClientDetailsModalContent } from '../components/clients/ClientDetailsModalContent';
import { ClientForm } from '../components/forms/ClientForm';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useAppContext } from '../context/AppContext';
import { CLIENT_STATUS_LABELS, formatDateTime, getInitials } from '../utils/format';
import {
  buildRecord,
  getActivitiesForEntity,
  getRelatedTasks,
  getResourcesForEntity,
  sortByDateAsc,
  sortByDateDesc,
} from '../utils/workspace';

function getStatusTone(status: Client['status']): 'slate' | 'amber' | 'green' {
  if (status === 'active') return 'green';
  if (status === 'onboarding') return 'amber';
  return 'slate';
}

const clientHeroPalette = {
  '--hero-metric-positive-bg': 'rgba(248, 251, 255, 0.08)',
  '--hero-metric-positive-border': 'rgba(156, 207, 190, 0.3)',
  '--hero-metric-positive-text': '#ffffff',
  '--hero-metric-positive-label': '#9bc8b8',
  '--hero-metric-positive-description': 'rgba(255, 255, 255, 0.68)',
  '--hero-metric-positive-shadow': '0 10px 24px rgba(12, 20, 31, 0.14)',
  '--hero-metric-positive-icon-bg': 'rgba(255, 255, 255, 0.1)',
  '--hero-metric-positive-icon-text': '#9bc8b8',
  '--hero-metric-accent-bg': 'rgba(248, 251, 255, 0.08)',
  '--hero-metric-accent-border': 'rgba(169, 191, 233, 0.28)',
  '--hero-metric-accent-text': '#ffffff',
  '--hero-metric-accent-label': '#a9bfe9',
  '--hero-metric-accent-description': 'rgba(255, 255, 255, 0.68)',
  '--hero-metric-accent-shadow': '0 10px 24px rgba(12, 20, 31, 0.14)',
  '--hero-metric-accent-icon-bg': 'rgba(255, 255, 255, 0.1)',
  '--hero-metric-accent-icon-text': '#a9bfe9',
  '--hero-metric-alert-bg': 'rgba(248, 251, 255, 0.08)',
  '--hero-metric-alert-border': 'rgba(213, 222, 232, 0.24)',
  '--hero-metric-alert-text': '#ffffff',
  '--hero-metric-alert-label': '#c4d0dd',
  '--hero-metric-alert-description': 'rgba(255, 255, 255, 0.64)',
  '--hero-metric-alert-shadow': '0 10px 24px rgba(12, 20, 31, 0.14)',
  '--hero-metric-alert-icon-bg': 'rgba(255, 255, 255, 0.1)',
  '--hero-metric-alert-icon-text': '#c4d0dd',
} as React.CSSProperties;

export default function Clientes() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const { state, addClient, updateClient, archiveClient } = useAppContext();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Client['status']>('all');
  const [nicheFilter, setNicheFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'nextDelivery' | 'recent'>('name');
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);

  const selectedClient = state.clients.find((client) => client.id === clientId);
  const usersRecord = useMemo(() => buildRecord(state.users), [state.users]);

  const niches = useMemo(
    () => ['all', ...new Set(state.clients.map((client) => client.niche).filter(Boolean))],
    [state.clients],
  );

  const filteredClients = useMemo(() => {
    const normalizedQuery = query.toLowerCase();
    const items = state.clients.filter((client) => {
      const matchesQuery =
        !normalizedQuery ||
        `${client.name} ${client.niche} ${client.primaryContact} ${client.email}`.toLowerCase().includes(normalizedQuery);
      const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
      const matchesNiche = nicheFilter === 'all' || client.niche === nicheFilter;
      return matchesQuery && matchesStatus && matchesNiche;
    });

    if (sortBy === 'nextDelivery') {
      return sortByDateAsc<Client>(items, (client) => client.nextDelivery);
    }
    if (sortBy === 'recent') {
      return sortByDateDesc<Client>(items, (client) => client.startDate);
    }
    return [...items].sort((left, right) => left.name.localeCompare(right.name));
  }, [nicheFilter, query, sortBy, state.clients, statusFilter]);

  const activeClients = state.clients.filter((client) => client.status === 'active').length;
  const onboardingClients = state.clients.filter((client) => client.status === 'onboarding').length;
  const pausedClients = state.clients.filter((client) => client.status === 'paused').length;
  const activePortfolio = state.clients.filter((client) => client.status !== 'archived').length;

  const relatedContents = selectedClient
    ? sortByDateAsc<Content>(
        state.contents.filter((content) => content.clientId === selectedClient.id && content.status !== 'archived'),
        (content) => content.publishDate ?? content.deadline,
      )
    : [];
  const relatedCampaigns = selectedClient
    ? sortByDateDesc<Campaign>(
        state.campaigns.filter((campaign) => campaign.clientId === selectedClient.id && campaign.status !== 'archived'),
        (campaign) => campaign.startDate,
      )
    : [];
  const relatedTasks = selectedClient ? sortByDateAsc<Task>(getRelatedTasks(state.tasks, selectedClient.id, 'client'), (task) => task.deadline) : [];
  const relatedResources = selectedClient ? getResourcesForEntity(state.resources, 'client', selectedClient.id) : [];
  const clientActivities = selectedClient ? getActivitiesForEntity(state.activities, 'client', selectedClient.id) : [];

  const deliveryQueue = useMemo(
    () =>
      sortByDateAsc<Client>(
        state.clients.filter((client) => client.status !== 'archived' && client.nextDelivery),
        (client) => client.nextDelivery,
      ).slice(0, 5),
    [state.clients],
  );

  const recentEntries = useMemo(
    () => sortByDateDesc<Client>(state.clients.filter((client) => client.status !== 'archived'), (client) => client.startDate).slice(0, 4),
    [state.clients],
  );

  const nicheBreakdown = useMemo(
    () =>
      Object.entries(
        state.clients.reduce<Record<string, number>>((accumulator, client) => {
          if (client.status === 'archived') return accumulator;
          accumulator[client.niche] = (accumulator[client.niche] ?? 0) + 1;
          return accumulator;
        }, {}),
      )
        .sort((left, right) => Number(right[1]) - Number(left[1]))
        .slice(0, 5),
    [state.clients],
  );

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0 space-y-8">
          <div style={clientHeroPalette}>
            <OperationalHero
              eyebrow="Diretório operacional"
              title="Clientes"
              description="Visualize a carteira em formato de operação: quem está ativo, quem está entrando, próximas entregas e distribuição por nicho em uma leitura rápida."
              action={
                <button
                  type="button"
                  onClick={() => setModalMode('create')}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
                >
                  <Plus className="h-4 w-4" />
                  Novo cliente
                </button>
              }
              metrics={[
                {
                  label: 'Ativos',
                  value: activeClients,
                  description: 'Contas em produção recorrente.',
                  tone: 'positive',
                  icon: <Users2 className="h-4 w-4" />,
                },
                {
                  label: 'Onboarding',
                  value: onboardingClients,
                  description: 'Clientes em estruturação inicial.',
                  tone: 'accent',
                  icon: <Sparkles className="h-4 w-4" />,
                },
                {
                  label: 'Pausados',
                  value: pausedClients,
                  description: 'Clientes fora da rotina ativa.',
                  tone: 'alert',
                  icon: <BriefcaseBusiness className="h-4 w-4" />,
                },
              ]}
              sectionClassName="gap-0 xl:grid-cols-1"
            />
          </div>

          <section className="space-y-4">
          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-white p-4 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_170px_170px_170px]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por marca, nicho ou contato"
                  className="w-full rounded-full border border-[var(--color-border)] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-ink)]"
                />
              </label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as typeof statusFilter)}
                className="rounded-full border border-[var(--color-border)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]"
              >
                <option value="all">Todos os status</option>
                <option value="active">Ativo</option>
                <option value="onboarding">Onboarding</option>
                <option value="paused">Pausado</option>
                <option value="archived">Arquivado</option>
              </select>
              <select
                value={nicheFilter}
                onChange={(event) => setNicheFilter(event.target.value)}
                className="rounded-full border border-[var(--color-border)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]"
              >
                {niches.map((niche) => (
                  <option key={niche} value={niche}>
                    {niche === 'all' ? 'Todos os nichos' : niche}
                  </option>
                ))}
              </select>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as typeof sortBy)}
                className="rounded-full border border-[var(--color-border)] bg-white px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]"
              >
                <option value="name">Ordenar por nome</option>
                <option value="nextDelivery">Ordenar por entrega</option>
                <option value="recent">Ordenar por entrada</option>
              </select>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { label: 'Ativos', value: activeClients },
                { label: 'Onboarding', value: onboardingClients },
                { label: 'Pausados', value: pausedClients },
                { label: 'Filtrados', value: filteredClients.length },
              ].map((item) => (
                <span key={item.label} className="rounded-full border border-[var(--color-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--color-text-muted)]">
                  {item.label}: <span className="font-semibold text-[var(--color-ink)]">{item.value}</span>
                </span>
              ))}
            </div>
          </div>

          {filteredClients.length ? (
            <div className="space-y-2 lg:space-y-4">
              <div className="hidden grid-cols-[minmax(0,1.35fr)_170px_180px_160px_auto] gap-4 px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--color-text-muted)] opacity-80 lg:grid">
                <span>Marca</span>
                <span>Contato</span>
                <span>Operação</span>
                <span>Responsável</span>
                <span className="text-right">Acoes</span>
              </div>

              <div className="space-y-3">
                {filteredClients.map((client) => {
                  const owner = usersRecord[client.ownerId ?? ''];
                  return (
                    <div key={client.id} className="group grid items-center gap-5 lg:gap-6 rounded-[28px] border border-[var(--color-border-soft)] bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:border-[var(--color-ink)] hover:shadow-lg lg:grid-cols-[minmax(0,1.35fr)_170px_180px_160px_auto]">
                      <div className="min-w-0">
                        <div className="flex items-center gap-4">
                          {client.avatarUrl ? (
                            <img src={client.avatarUrl} alt={client.name} className="h-14 w-14 shrink-0 rounded-[18px] border border-[var(--color-border-soft)] object-cover shadow-sm transition-transform group-hover:scale-105" />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] text-sm font-bold text-[var(--color-text-muted)] shadow-sm transition-transform group-hover:scale-105">
                              {getInitials(client.name)}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="truncate text-lg font-semibold tracking-tight text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-accent-ink)]">{client.name}</h3>
                              <Badge tone={getStatusTone(client.status)}>{CLIENT_STATUS_LABELS[client.status]}</Badge>
                            </div>
                            <p className="mt-1 text-[13px] font-medium text-[var(--color-text-muted)]">{client.niche}</p>
                            <p className="mt-1.5 line-clamp-1 text-[13px] leading-relaxed text-[var(--color-ink)] opacity-70">
                              {client.description || 'Sem descrição interna cadastrada.'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5 text-[13px] text-[var(--color-text-muted)]">
                        <p className="font-semibold text-[var(--color-ink)]">{client.primaryContact}</p>
                        <p className="opacity-80">{client.email}</p>
                        <p className="opacity-80">{client.phone}</p>
                      </div>

                      <div className="space-y-1.5 text-[13px] text-[var(--color-text-muted)]">
                        <p className="font-semibold text-[var(--color-ink)]">{formatDateTime(client.nextDelivery)}</p>
                        <p className="font-medium text-[var(--color-ink)] opacity-70">{client.monthlyContentQuota} peças / mês</p>
                        <p className="opacity-80">{client.plan}</p>
                      </div>

                      <div className="space-y-1.5 text-[13px] text-[var(--color-text-muted)]">
                        <p className="font-semibold text-[var(--color-ink)]">{owner?.name ?? 'Sem responsável'}</p>
                        <p className="opacity-80">{owner?.role ?? 'Operação'}</p>
                      </div>

                      <div className="flex flex-wrap items-center justify-start lg:justify-end gap-2 border-t border-[var(--color-border-soft)] pt-4 lg:border-t-0 lg:pt-0">
                        <button
                          type="button"
                          onClick={() => navigate(`/clientes/${client.id}`)}
                          className="flex h-[42px] w-[calc(50%-4px)] lg:w-auto items-center justify-center gap-2 rounded-full bg-[var(--color-ink)] px-5 text-[13px] font-semibold text-white transition hover:bg-black"
                        >
                          Abrir
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            navigate(`/clientes/${client.id}`);
                            setModalMode('edit');
                          }}
                          className="flex h-[42px] w-[calc(50%-4px)] lg:w-auto items-center justify-center rounded-full border border-[var(--color-border)] bg-transparent px-5 text-[13px] font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
                        >
                          Editar
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <EmptyState
              title="Nenhum cliente encontrado"
              description="Ajuste os filtros ou crie um novo cliente para iniciar a operação."
              action={
                <button
                  type="button"
                  onClick={() => setModalMode('create')}
                  className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black"
                >
                  Criar cliente
                </button>
              }
            />
          )}
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-[32px] border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] p-6 shadow-[0_18px_44px_rgba(173,130,43,0.12)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--color-accent-icon)]">Carteira ativa</p>
                <h2 className="mt-3 text-3xl font-light text-[var(--color-accent-strong)]">{activePortfolio}</h2>
              </div>
              <div className="rounded-full bg-white/70 p-3 text-[var(--color-accent-icon)]">
                <CalendarClock className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--color-accent-ink)]">
              {deliveryQueue.length} entregas mapeadas nas próximas datas da operação.
            </p>
          </div>

          <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Próximas entregas</h2>
              <span className="rounded-full bg-[var(--color-surface-soft)] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                {deliveryQueue.length}
              </span>
            </div>
            <div className="mt-4 space-y-3">
              {deliveryQueue.map((client) => (
                <button
                  key={client.id}
                  type="button"
                  onClick={() => navigate(`/clientes/${client.id}`)}
                  className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface-soft)] px-4 py-3 text-left transition hover:bg-[var(--color-surface-soft)]"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--color-ink)]">{client.name}</p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatDateTime(client.nextDelivery)}</p>
                  </div>
                  <Badge tone={getStatusTone(client.status)}>{CLIENT_STATUS_LABELS[client.status]}</Badge>
                </button>
              ))}
              {!deliveryQueue.length ? <p className="text-sm text-[var(--color-text-muted)]">Sem entregas próximas cadastradas.</p> : null}
            </div>
          </div>

          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <h2 className="text-lg font-medium text-[var(--color-ink)]">Mix de nichos</h2>
            <div className="mt-5 space-y-4">
              {nicheBreakdown.map(([niche, total]) => (
                <div key={niche}>
                  <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-[var(--color-ink)]">{niche}</span>
                    <span className="text-[var(--color-text-muted)]">{total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--color-surface-soft)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-ink)]"
                      style={{ width: `${Math.max((total / Math.max(activePortfolio, 1)) * 100, 12)}%` }}
                    />
                  </div>
                </div>
              ))}
              {!nicheBreakdown.length ? <p className="text-sm text-[var(--color-text-muted)]">Nenhum nicho ativo no momento.</p> : null}
            </div>
          </div>

          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <h2 className="text-lg font-medium text-[var(--color-ink)]">Entradas recentes</h2>
            <div className="mt-4 space-y-3">
              {recentEntries.map((client) => (
                <button
                  key={client.id}
                  type="button"
                  onClick={() => navigate(`/clientes/${client.id}`)}
                  className="flex w-full items-center gap-3 rounded-[22px] bg-[var(--color-surface-soft)] px-4 py-3 text-left transition hover:bg-[var(--color-surface-soft)]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] bg-white text-sm font-semibold text-[var(--color-text-muted)]">
                    {getInitials(client.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--color-ink)]">{client.name}</p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatDateTime(client.startDate)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <Modal
        open={Boolean(selectedClient) && modalMode !== 'edit'}
        title={selectedClient?.name ?? 'Detalhes do cliente'}
        description="Acompanhe resumo operacional, entregas, campanhas, tarefas, materiais e histórico do cliente em um único contexto."
        onClose={() => navigate('/clientes')}
        size="xl"
      >
        {selectedClient ? (
          <ClientDetailsModalContent
            client={selectedClient}
            usersRecord={usersRecord}
            relatedContents={relatedContents}
            relatedCampaigns={relatedCampaigns}
            relatedTasks={relatedTasks}
            relatedResources={relatedResources}
            clientActivities={clientActivities}
            onEdit={() => setModalMode('edit')}
            onArchive={() => archiveClient(selectedClient.id)}
          />
        ) : null}
      </Modal>

      <Modal
        open={modalMode !== null}
        title={modalMode === 'create' ? 'Novo cliente' : `Editar ${selectedClient?.name ?? 'cliente'}`}
        description="Cadastre marcas e mantenha todas as informações operacionais centralizadas no workspace."
        onClose={() => setModalMode(null)}
      >
        <ClientForm
          initialValues={modalMode === 'edit' ? selectedClient : undefined}
          users={state.users}
          onCancel={() => setModalMode(null)}
          onSubmit={async (values) => {
            if (modalMode === 'edit' && selectedClient) {
              updateClient(selectedClient.id, values);
            } else {
              const nextId = addClient(values);
              navigate(`/clientes/${nextId}`);
            }
            setModalMode(null);
          }}
        />
      </Modal>
    </div>
  );
}
