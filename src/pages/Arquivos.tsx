import React, { useMemo, useState } from 'react';
import { ArrowUpRight, ExternalLink, FileText, Filter, Link as LinkIcon, Plus, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Resource } from '../types';
import { ResourceForm } from '../components/forms/ResourceForm';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { useAppContext } from '../context/AppContext';
import { getResourceDisplayLocation } from '../data/supabase/resourceStorage';
import {
  cn,
  ENTITY_TYPE_LABELS,
  RESOURCE_CATEGORY_LABELS,
  RESOURCE_KIND_LABELS,
  formatDateTime,
  getEntityRoute,
} from '../utils/format';
import { buildRecord, getEntityLabel, sortByDateDesc } from '../utils/workspace';

const RESOURCE_CATEGORY_ORDER: Resource['category'][] = ['briefing', 'asset', 'document', 'reference'];

function getKindTone(kind: Resource['kind']): 'blue' | 'amber' {
  return kind === 'file' ? 'blue' : 'amber';
}

function getEntityTone(entityType: Resource['entityType']): 'green' | 'blue' | 'amber' {
  if (entityType === 'client') return 'green';
  if (entityType === 'content' || entityType === 'project_stage') return 'blue';
  return 'amber';
}

function getCategoryShellClass(category: Resource['category']) {
  if (category === 'reference') return 'border-[var(--color-accent-border)] bg-[var(--color-accent-soft)]';
  if (category === 'asset') return 'border-[var(--color-info-border)] bg-[var(--color-info-soft)]';
  if (category === 'document') return 'border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]';
  return 'border-[var(--color-success-border)] bg-[var(--color-success-soft)]';
}

export default function Arquivos() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, addResource, openResource } = useAppContext();

  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | Resource['kind']>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Resource['category']>('all');
  const [entityTypeFilter, setEntityTypeFilter] = useState<'all' | Resource['entityType']>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const resourceId = searchParams.get('resourceId') ?? '';
  const selectedResource = state.resources.find((resource) => resource.id === resourceId);
  const userRecord = useMemo(() => buildRecord(state.users), [state.users]);

  const resourcesWithoutCategoryFilter = useMemo(
    () =>
      state.resources.filter((resource) => {
        const matchesQuery =
          !query.trim() ||
          `${resource.name} ${resource.url} ${resource.file?.storageKey ?? ''} ${resource.file?.fileName ?? ''}`
            .toLowerCase()
            .includes(query.toLowerCase());
        const matchesKind = kindFilter === 'all' || resource.kind === kindFilter;
        const matchesEntityType = entityTypeFilter === 'all' || resource.entityType === entityTypeFilter;
        return matchesQuery && matchesKind && matchesEntityType;
      }),
    [entityTypeFilter, kindFilter, query, state.resources],
  );

  const filteredResources = useMemo(
    () =>
      sortByDateDesc<Resource>(
        resourcesWithoutCategoryFilter.filter((resource) => categoryFilter === 'all' || resource.category === categoryFilter),
        (resource) => resource.createdAt,
      ),
    [categoryFilter, resourcesWithoutCategoryFilter],
  );

  const fileCount = state.resources.filter((resource) => resource.kind === 'file').length;
  const linkCount = state.resources.filter((resource) => resource.kind === 'link').length;
  const userRecordName = selectedResource ? userRecord[selectedResource.addedById ?? '']?.name ?? 'Equipe' : 'Equipe';

  const categoryCounts = useMemo(
    () =>
      RESOURCE_CATEGORY_ORDER.map((category) => ({
        category,
        count: resourcesWithoutCategoryFilter.filter((resource) => resource.category === category).length,
      })),
    [resourcesWithoutCategoryFilter],
  );

  const activeFilterCount = [
    query.trim().length > 0,
    kindFilter !== 'all',
    categoryFilter !== 'all',
    entityTypeFilter !== 'all',
  ].filter(Boolean).length;

  const selectedVisible = selectedResource ? filteredResources.some((resource) => resource.id === selectedResource.id) : false;
  const relatedResourcesCount = selectedResource
    ? state.resources.filter(
        (resource) => resource.entityType === selectedResource.entityType && resource.entityId === selectedResource.entityId,
      ).length
    : 0;

  const clearFilters = () => {
    setQuery('');
    setKindFilter('all');
    setCategoryFilter('all');
    setEntityTypeFilter('all');
  };

  const closeInspector = () => setSearchParams({});

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[34px] border border-[var(--color-border-soft)] bg-[radial-gradient(circle_at_top_right,rgba(217,187,114,0.18),transparent_26%),linear-gradient(135deg,#122235_0%,#203753_58%,#35455A_100%)] p-7 text-white shadow-[0_24px_60px_rgba(18,34,53,0.16)] md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/62">Biblioteca operacional</p>
            <h1 className="mt-4 text-4xl font-medium tracking-[-0.04em] text-white">Arquivos e referências</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/76">
              Encontre briefings, assets, documentos e links em um fluxo mais direto: buscar, filtrar, abrir e vincular
              materiais sem navegar por camadas de cards auxiliares.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/92"
          >
            <Plus className="h-4 w-4" />
            Novo material
          </button>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <span className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm text-white/78">
            {state.resources.length} materiais no acervo
          </span>
          <span className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm text-white/78">
            {fileCount} arquivos
          </span>
          <span className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm text-white/78">
            {linkCount} links
          </span>
          <span className="rounded-full border border-white/10 bg-white/8 px-4 py-2 text-sm text-white/78">
            {filteredResources.length} no recorte atual
          </span>
        </div>
      </section>

      <Card className="border-[var(--color-border-soft)] bg-white p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <label className="relative block w-full xl:max-w-[36rem]">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nome do material, URL ou repertório associado"
              className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[var(--color-ink)]"
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowFilters((current) => !current)}
              className={cn(
                'inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition',
                showFilters || activeFilterCount
                  ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                  : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)]',
              )}
            >
              <Filter className="h-4 w-4" />
              Filtros
              {activeFilterCount ? <span className="rounded-full bg-white/14 px-2 py-0.5 text-xs">{activeFilterCount}</span> : null}
            </button>

            {activeFilterCount ? (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-full border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-text-muted)] transition hover:bg-[var(--color-surface-soft)]"
              >
                Limpar recorte
              </button>
            ) : null}

            <Badge tone="slate">{filteredResources.length} resultados</Badge>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={cn(
              'rounded-full border px-4 py-2 text-sm font-medium transition',
              categoryFilter === 'all'
                ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)]',
            )}
          >
            Todos ({resourcesWithoutCategoryFilter.length})
          </button>
          {categoryCounts.map((item) => (
            <button
              key={item.category}
              type="button"
              onClick={() => setCategoryFilter(item.category)}
              className={cn(
                'rounded-full border px-4 py-2 text-sm font-medium transition',
                categoryFilter === item.category
                  ? 'border-[var(--color-ink)] bg-[var(--color-ink)] text-white'
                  : 'border-[var(--color-border)] text-[var(--color-text-muted)] hover:bg-[var(--color-surface-soft)]',
              )}
            >
              {RESOURCE_CATEGORY_LABELS[item.category]} ({item.count})
            </button>
          ))}
        </div>

        {showFilters ? (
          <div className="mt-4 grid gap-3 border-t border-[var(--color-border-soft)] pt-4 md:grid-cols-2 xl:grid-cols-[220px_240px_minmax(0,1fr)]">
            <select
              value={kindFilter}
              onChange={(event) => setKindFilter(event.target.value as typeof kindFilter)}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]"
            >
              <option value="all">Todos os tipos</option>
              <option value="file">Arquivos</option>
              <option value="link">Links</option>
            </select>

            <select
              value={entityTypeFilter}
              onChange={(event) => setEntityTypeFilter(event.target.value as typeof entityTypeFilter)}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-sm outline-none transition focus:border-[var(--color-ink)]"
            >
              <option value="all">Todos os contextos</option>
              <option value="client">Cliente</option>
              <option value="content">Conteúdo</option>
              <option value="campaign">Campanha</option>
              <option value="project">Projeto</option>
              <option value="project_stage">Etapa</option>
              <option value="project_deliverable">Entregavel</option>
            </select>

            <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--color-text-muted)]">
              <span className="rounded-full bg-[var(--color-surface-soft)] px-4 py-2">Busca, tipo e contexto refinam a grade abaixo.</span>
              {activeFilterCount ? <span className="rounded-full bg-[var(--color-surface-soft)] px-4 py-2">{activeFilterCount} filtros ativos</span> : null}
            </div>
          </div>
        ) : null}
      </Card>

      <div className={cn('grid items-start gap-6', selectedResource ? 'xl:grid-cols-[minmax(0,1fr)_340px]' : 'grid-cols-1')}>
        <div>
          {filteredResources.length ? (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {filteredResources.map((resource) => (
                <article
                  key={resource.id}
                  className={cn(
                    'rounded-[28px] border bg-[var(--color-surface)] p-5 shadow-[0_12px_34px_rgba(33,33,33,0.05)] transition duration-200',
                    resource.id === resourceId
                      ? 'border-[var(--color-ink)] shadow-[0_18px_44px_rgba(33,33,33,0.12)]'
                      : 'border-[var(--color-border-soft)] hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(33,33,33,0.08)]',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                      <Badge tone={getKindTone(resource.kind)}>{RESOURCE_KIND_LABELS[resource.kind]}</Badge>
                      <Badge tone={getEntityTone(resource.entityType)}>{ENTITY_TYPE_LABELS[resource.entityType]}</Badge>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSearchParams({ resourceId: resource.id })}
                      className="rounded-full border border-[var(--color-border)] bg-white p-2 text-[var(--color-text-muted)] transition hover:text-[var(--color-ink)]"
                      aria-label={`Abrir detalhes de ${resource.name}`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>

                  <button type="button" onClick={() => setSearchParams({ resourceId: resource.id })} className="mt-4 block w-full text-left">
                    <h2 className="text-xl font-medium leading-7 text-[var(--color-ink)]">{resource.name}</h2>
                    <p className="mt-2 break-all text-sm leading-6 text-[var(--color-text-muted)]">{getResourceDisplayLocation(resource)}</p>
                  </button>

                  <div className={cn('mt-4 rounded-[22px] border p-4', getCategoryShellClass(resource.category))}>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                      {RESOURCE_CATEGORY_LABELS[resource.category]}
                    </p>
                    <p className="mt-2 font-medium text-[var(--color-ink)]">{getEntityLabel(state, resource.entityType, resource.entityId)}</p>
                    <p className="mt-1 text-xs text-[var(--color-text-muted)]">{ENTITY_TYPE_LABELS[resource.entityType]}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Adicionado em</p>
                      <p className="mt-2 text-sm text-[var(--color-ink)]">{formatDateTime(resource.createdAt)}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void openResource(resource)}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)]"
                    >
                      Abrir
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Nenhum material encontrado"
              description="Ajuste o recorte ou adicione um novo arquivo para manter o acervo centralizado."
              action={
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black"
                >
                  Adicionar material
                </button>
              }
            />
          )}
        </div>

        {selectedResource ? (
          <div className="space-y-4 xl:sticky xl:top-24">
            <Card className="border-transparent bg-[var(--color-ink)] p-6 text-white">
              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={getKindTone(selectedResource.kind)}>{RESOURCE_KIND_LABELS[selectedResource.kind]}</Badge>
                  <Badge tone="slate" className="border-white/12 bg-white/8 text-white/80">
                    {RESOURCE_CATEGORY_LABELS[selectedResource.category]}
                  </Badge>
                </div>

                <div>
                  <h2 className="text-3xl font-medium tracking-[-0.04em] text-white">{selectedResource.name}</h2>
                  <p className="mt-3 break-all text-sm leading-6 text-white/72">{getResourceDisplayLocation(selectedResource)}</p>
                </div>

                {!selectedVisible ? (
                  <div className="rounded-[22px] border border-white/10 bg-white/8 p-4 text-sm leading-6 text-white/78">
                    Este item está fora do recorte atual. Ele permanece aberto aqui para comparação.
                  </div>
                ) : null}

                <div className="rounded-[22px] border border-white/10 bg-white/8 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">Contexto</p>
                  <p className="mt-2 text-sm text-white/72">{ENTITY_TYPE_LABELS[selectedResource.entityType]}</p>
                  <p className="mt-1 text-lg font-medium text-white">{getEntityLabel(state, selectedResource.entityType, selectedResource.entityId)}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => void openResource(selectedResource)}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/92"
                  >
                    Abrir material
                    <ExternalLink className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(getEntityRoute(selectedResource.entityType, selectedResource.entityId))}
                    className="rounded-full border border-white/12 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    Abrir contexto
                  </button>
                  <button
                    type="button"
                    onClick={closeInspector}
                    className="rounded-full border border-white/12 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </Card>

            <Card className="border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6">
              <h3 className="text-xl font-medium text-[var(--color-ink)]">Detalhes rápidos</h3>
              <div className="mt-4 space-y-3 rounded-[22px] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] p-4 text-sm text-[var(--color-text-muted)]">
                <p>Tipo: {RESOURCE_KIND_LABELS[selectedResource.kind]}</p>
                <p>Categoria: {RESOURCE_CATEGORY_LABELS[selectedResource.category]}</p>
                <p>Adicionado em: {formatDateTime(selectedResource.createdAt)}</p>
                <p>Adicionado por: {userRecordName}</p>
                <p>Itens no mesmo contexto: {relatedResourcesCount}</p>
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      <Modal
        open={modalOpen}
        title="Novo material"
        description="Vincule arquivos, links e referências diretamente ao cliente, conteúdo ou campanha correspondente."
        onClose={() => setModalOpen(false)}
      >
        <ResourceForm
          clients={state.clients.filter((client) => client.status !== 'archived')}
          campaigns={state.campaigns.filter((campaign) => campaign.status !== 'archived')}
          contents={state.contents.filter((content) => content.status !== 'archived')}
          projects={state.projects.filter((project) => project.status !== 'archived')}
          projectStages={state.projectStages.filter((stage) => !stage.archivedAt)}
          projectDeliverables={state.projectDeliverables.filter((deliverable) => !deliverable.archivedAt)}
          onCancel={() => setModalOpen(false)}
          onSubmit={async (values) => {
            const nextId = await addResource(values);
            if (!nextId) return;
            setSearchParams({ resourceId: nextId });
            setModalOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}
