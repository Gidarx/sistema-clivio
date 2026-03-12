import React, { useMemo, useState } from 'react';
import { FileText, Link as LinkIcon, Plus, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Resource } from '../types';
import { ResourceForm } from '../components/forms/ResourceForm';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useAppContext } from '../context/AppContext';
import {
  ENTITY_TYPE_LABELS,
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_KIND_LABELS,
  formatDateTime,
  getEntityRoute,
} from '../utils/format';
import { buildRecord, getEntityLabel, sortByDateDesc } from '../utils/workspace';

function getKindTone(kind: Resource['kind']): 'blue' | 'amber' {
  return kind === 'file' ? 'blue' : 'amber';
}

export default function Arquivos() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, addResource } = useAppContext();

  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | Resource['kind']>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Resource['category']>('all');
  const [entityTypeFilter, setEntityTypeFilter] = useState<'all' | Resource['entityType']>('all');
  const [modalOpen, setModalOpen] = useState(false);

  const resourceId = searchParams.get('resourceId') ?? '';
  const selectedResource = state.resources.find((resource) => resource.id === resourceId);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);

  const filteredResources = useMemo(
    () =>
      sortByDateDesc<Resource>(
        state.resources.filter((resource) => {
          const matchesQuery =
            !query.trim() || `${resource.name} ${resource.url}`.toLowerCase().includes(query.toLowerCase());
          const matchesKind = kindFilter === 'all' || resource.kind === kindFilter;
          const matchesCategory = categoryFilter === 'all' || resource.category === categoryFilter;
          const matchesEntityType = entityTypeFilter === 'all' || resource.entityType === entityTypeFilter;
          return matchesQuery && matchesKind && matchesCategory && matchesEntityType;
        }),
        (resource) => resource.createdAt,
      ),
    [categoryFilter, entityTypeFilter, kindFilter, query, state.resources],
  );

  const fileCount = state.resources.filter((resource) => resource.kind === 'file').length;
  const linkCount = state.resources.filter((resource) => resource.kind === 'link').length;
  const referenceCount = state.resources.filter((resource) => resource.category === 'reference').length;

  return (
    <div className="space-y-8">
      <OperationalHero
        eyebrow="Biblioteca contextual"
        title="Arquivos e referencias"
        description="Trabalhe com uma biblioteca viva: filtre por tipo, categoria e contexto para encontrar materiais sem depender de listagens repetitivas."
        action={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90"
          >
            <Plus className="h-4 w-4" />
            Novo material
          </button>
        }
        metrics={[
          {
            label: 'Arquivos',
            value: fileCount,
            description: 'Materiais binarios, entregaveis e uploads salvos.',
          },
          {
            label: 'Links',
            value: linkCount,
            description: 'URLs externas e referencias rapidas de apoio.',
            tone: 'accent',
          },
          {
            label: 'Referencias',
            value: referenceCount,
            description: 'Itens marcados para briefing, pauta e pesquisa.',
          },
        ]}
        aside={
          <>
            <div className="rounded-[32px] border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] p-6 shadow-[0_18px_44px_rgba(173,130,43,0.12)]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-medium text-[var(--color-accent-strong)]">Acervo ativo</h2>
                <FileText className="h-5 w-5 text-[var(--color-accent-icon)]" />
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--color-accent-ink)]">
                {state.resources.length} materiais disponiveis na base, conectados a clientes, conteudos e campanhas.
              </p>
            </div>

            <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
              <h2 className="text-lg font-medium text-[var(--color-ink)]">Ultimos adicionados</h2>
              <div className="mt-4 space-y-3">
                {filteredResources.slice(0, 4).map((resource) => (
                  <button
                    key={resource.id}
                    type="button"
                    onClick={() => setSearchParams({ resourceId: resource.id })}
                    className="flex w-full items-center justify-between rounded-[22px] bg-[var(--color-surface-soft)] px-4 py-3 text-left transition hover:bg-[var(--color-surface-soft)]"
                  >
                    <div>
                      <p className="font-medium text-[var(--color-ink)]">{resource.name}</p>
                      <p className="mt-1 text-xs text-[var(--color-text-muted)]">{formatDateTime(resource.createdAt)}</p>
                    </div>
                    <Badge tone={getKindTone(resource.kind)}>{RESOURCE_KIND_LABELS[resource.kind]}</Badge>
                  </button>
                ))}
              </div>
            </div>
          </>
        }
        sectionClassName="xl:grid-cols-[minmax(0,1.15fr)_340px]"
      />

      <div className={selectedResource ? 'grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)_360px]' : 'grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]'}>
        <aside className="space-y-4">
          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <h2 className="text-lg font-medium text-[var(--color-ink)]">Facetas</h2>

            <div className="mt-5 space-y-5">
              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Tipo</p>
                <div className="space-y-2">
                  {[
                    { id: 'all', label: 'Todos' },
                    { id: 'file', label: 'Arquivos' },
                    { id: 'link', label: 'Links' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setKindFilter(item.id as typeof kindFilter)}
                      className={`flex w-full items-center justify-between rounded-[18px] px-4 py-3 text-sm transition ${
                        kindFilter === item.id ? 'bg-[var(--color-ink)] text-white' : 'bg-[var(--color-surface-soft)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs opacity-70">
                        {item.id === 'all' ? state.resources.length : state.resources.filter((resource) => resource.kind === item.id).length}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Categoria</p>
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setCategoryFilter('all')}
                    className={`flex w-full items-center justify-between rounded-[18px] px-4 py-3 text-sm transition ${
                      categoryFilter === 'all' ? 'bg-[var(--color-ink)] text-white' : 'bg-[var(--color-surface-soft)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)]'
                    }`}
                  >
                    <span>Todas</span>
                    <span className="text-xs opacity-70">{state.resources.length}</span>
                  </button>
                  {Object.entries(RESOURCE_CATEGORY_LABELS).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setCategoryFilter(id as typeof categoryFilter)}
                      className={`flex w-full items-center justify-between rounded-[18px] px-4 py-3 text-sm transition ${
                        categoryFilter === id ? 'bg-[var(--color-ink)] text-white' : 'bg-[var(--color-surface-soft)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)]'
                      }`}
                    >
                      <span>{label}</span>
                      <span className="text-xs opacity-70">{state.resources.filter((resource) => resource.category === id).length}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        <div className="space-y-5">
          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_200px]">
              <label className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Buscar por nome ou URL"
                  className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-ink)]"
                />
              </label>
              <select value={entityTypeFilter} onChange={(event) => setEntityTypeFilter(event.target.value as typeof entityTypeFilter)} className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]">
                <option value="all">Todos os contextos</option>
                <option value="client">Cliente</option>
                <option value="content">Conteudo</option>
                <option value="campaign">Campanha</option>
              </select>
            </div>
          </div>

          {filteredResources.length ? (
            <div className="overflow-hidden rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-[var(--color-surface-soft)] text-[var(--color-text-muted)]">
                    <tr>
                      <th className="px-5 py-4 font-medium">Material</th>
                      <th className="px-5 py-4 font-medium">Tipo</th>
                      <th className="px-5 py-4 font-medium">Contexto</th>
                      <th className="px-5 py-4 font-medium">Item</th>
                      <th className="px-5 py-4 font-medium">Data</th>
                      <th className="px-5 py-4 font-medium">Acoes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredResources.map((resource) => (
                      <tr key={resource.id} className="border-t border-[var(--color-border)]">
                        <td className="px-5 py-4">
                          <div>
                            <p className="font-medium text-[var(--color-ink)]">{resource.name}</p>
                            <p className="mt-1 text-xs text-[var(--color-text-muted)]">{resource.url}</p>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-2">
                            <Badge tone={getKindTone(resource.kind)}>{RESOURCE_KIND_LABELS[resource.kind]}</Badge>
                            <Badge tone="slate">{RESOURCE_CATEGORY_LABELS[resource.category]}</Badge>
                          </div>
                        </td>
                        <td className="px-5 py-4">{ENTITY_TYPE_LABELS[resource.entityType]}</td>
                        <td className="px-5 py-4">{getEntityLabel(state, resource.entityType, resource.entityId)}</td>
                        <td className="px-5 py-4">{formatDateTime(resource.createdAt)}</td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => setSearchParams({ resourceId: resource.id })} className="rounded-full border border-[var(--color-border)] px-3 py-2 text-xs font-medium text-[var(--color-text-muted)] transition hover:bg-white">
                              Abrir
                            </button>
                            <a href={resource.url} target="_blank" rel="noreferrer" className="rounded-full border border-[var(--color-border)] px-3 py-2 text-xs font-medium text-[var(--color-text-muted)] transition hover:bg-white">
                              Link
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <EmptyState
              title="Nenhum material encontrado"
              description="Adicione arquivos e links para centralizar referencias dentro do contexto certo."
              action={
                <button type="button" onClick={() => setModalOpen(true)} className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black">
                  Adicionar material
                </button>
              }
            />
          )}
        </div>

        {selectedResource ? (
          <div className="space-y-5">
            <Card className="bg-[var(--color-ink)] text-white">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={getKindTone(selectedResource.kind)}>{RESOURCE_KIND_LABELS[selectedResource.kind]}</Badge>
                  <Badge tone="slate">{RESOURCE_CATEGORY_LABELS[selectedResource.category]}</Badge>
                </div>
                <div>
                  <h2 className="text-3xl font-medium">{selectedResource.name}</h2>
                  <p className="mt-2 break-all text-sm text-white/70">{selectedResource.url}</p>
                </div>
                <div className="rounded-[22px] bg-white/6 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Contexto</p>
                  <p className="mt-2 text-sm text-white/70">{ENTITY_TYPE_LABELS[selectedResource.entityType]}</p>
                  <p className="mt-1 text-sm text-white/70">{getEntityLabel(state, selectedResource.entityType, selectedResource.entityId)}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a href={selectedResource.url} target="_blank" rel="noreferrer" className="rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90">
                    Abrir material
                  </a>
                  <button type="button" onClick={() => navigate(getEntityRoute(selectedResource.entityType, selectedResource.entityId))} className="rounded-full border border-white/10 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10">
                    Abrir contexto
                  </button>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Detalhes</h3>
              <div className="mt-4 space-y-3 rounded-[22px] bg-[var(--color-surface-soft)] p-4 text-sm text-[var(--color-text-muted)]">
                <p>Tipo: {RESOURCE_KIND_LABELS[selectedResource.kind]}</p>
                <p>Categoria: {RESOURCE_CATEGORY_LABELS[selectedResource.category]}</p>
                <p>Adicionado em: {formatDateTime(selectedResource.createdAt)}</p>
                <p>Adicionado por: {userRecord[selectedResource.addedById ?? '']?.name ?? 'Equipe'}</p>
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      <Modal
        open={modalOpen}
        title="Novo material"
        description="Vincule arquivos, links e referencias diretamente ao cliente, conteudo ou campanha correspondente."
        onClose={() => setModalOpen(false)}
      >
        <ResourceForm
          clients={state.clients.filter((client) => client.status !== 'archived')}
          campaigns={state.campaigns.filter((campaign) => campaign.status !== 'archived')}
          contents={state.contents.filter((content) => content.status !== 'archived')}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (values) => {
            const nextId = addResource(values);
            setSearchParams({ resourceId: nextId });
            setModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
