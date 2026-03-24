import React from 'react';
import { Bookmark, Check, FolderKanban, Globe, ImagePlus, Instagram, Linkedin, MessageSquare, Play, Settings2, Square, Twitter, Youtube } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { WorkspaceSettings } from '../../types';

type CatalogSectionProps = {
  draft: WorkspaceSettings;
  setDraft: React.Dispatch<React.SetStateAction<WorkspaceSettings>>;
  renderSectionSaveAction: () => React.ReactNode;
};

export function CatalogSection({ draft, setDraft, renderSectionSaveAction }: CatalogSectionProps) {
  return (
    <Card>
      <div className="flex items-center gap-3">
        <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
          <Settings2 className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-xl font-medium text-[var(--color-ink)]">Catálogo de Operação</h2>
          <p className="mt-1 text-sm text-[var(--color-text-muted)]">Habilite os canais e formatos que fazem parte da sua rotina de produção.</p>
        </div>
      </div>

      <div className="mt-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-[var(--color-text-muted)]" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--color-ink)]">Canais Sociais</h3>
              </div>
              <Badge tone="blue">{draft.channels.filter(c => c.enabled).length} Ativos</Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {draft.channels.map((channel) => {
                const Icon = {
                  instagram: Instagram,
                  facebook: () => (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                  ),
                  tiktok: () => (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5"/></svg>
                  ),
                  linkedin: Linkedin,
                  youtube: Youtube,
                  x: Twitter,
                  other: Globe
                }[channel.id] || Globe;

                return (
                  <label
                    key={channel.id}
                    className={`group relative flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-all hover:shadow-md ${
                      channel.enabled
                        ? 'border-[var(--color-ink)] bg-[var(--color-surface-soft)] shadow-sm'
                        : 'border-[var(--color-border-soft)] bg-white opacity-60 grayscale hover:grayscale-0 hover:opacity-100'
                    }`}
                  >
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      channel.enabled ? 'bg-white text-[var(--color-ink)]' : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="flex-1 text-sm font-bold text-[var(--color-ink)]">{channel.label}</span>
                    <div className="relative h-5 w-5">
                      <input
                        type="checkbox"
                        checked={channel.enabled}
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            channels: current.channels.map((item) =>
                              item.id === channel.id ? { ...item, enabled: event.target.checked } : item,
                            ),
                          }))
                        }
                        className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-[var(--color-border)] transition-all checked:border-[var(--color-ink)] checked:bg-[var(--color-ink)]"
                      />
                      <Check className="pointer-events-none absolute left-0 top-0 h-5 w-5 scale-0 text-white transition-transform peer-checked:scale-75" />
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-4">
              <div className="flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-[var(--color-text-muted)]" />
                <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--color-ink)]">Formatos de Entrega</h3>
              </div>
              <Badge tone="amber">{draft.contentTypes.filter(t => t.enabled).length} Ativos</Badge>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {draft.contentTypes.map((type) => {
                const Icon = {
                  post: ImagePlus,
                  carousel: () => (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
                  ),
                  reels: Play,
                  story: () => (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/></svg>
                  ),
                  video: Play,
                  campaign: FolderKanban,
                  single: Square
                }[type.id] || Square;

                return (
                  <label
                    key={type.id}
                    className={`group relative flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-all hover:shadow-md ${
                      type.enabled
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent-soft)]/30'
                        : 'border-[var(--color-border-soft)] bg-white opacity-60 grayscale hover:grayscale-0 hover:opacity-100'
                    }`}
                  >
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      type.enabled ? 'bg-white text-[var(--color-accent-ink)]' : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
                    }`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="flex-1 text-sm font-bold text-[var(--color-ink)]">{type.label}</span>
                    <div className="relative h-5 w-5">
                      <input
                        type="checkbox"
                        checked={type.enabled}
                        onChange={(event) =>
                          setDraft((current) => ({
                            ...current,
                            contentTypes: current.contentTypes.map((item) =>
                              item.id === type.id ? { ...item, enabled: event.target.checked } : item,
                            ),
                          }))
                        }
                        className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border-2 border-[var(--color-border)] transition-all checked:border-[var(--color-accent)] checked:bg-[var(--color-accent)]"
                      />
                      <Check className="pointer-events-none absolute left-0 top-0 h-5 w-5 scale-0 text-white transition-transform peer-checked:scale-75" />
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-12 flex items-center gap-6 rounded-[24px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm">
            <MessageSquare className="h-5 w-5 text-[var(--color-info-ink)]" />
          </div>
          <div>
            <p className="text-sm font-bold text-[var(--color-ink)]">Estrutura escalonável</p>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">O catálogo foi desenhado para aceitar novos identificadores diretamente no banco sem quebras de layout ou regra de negócio.</p>
          </div>
        </div>

        {renderSectionSaveAction()}
      </div>
    </Card>
  );
}
