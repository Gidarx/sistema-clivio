import React, { useEffect, useState } from 'react';
import { Bell, Settings2, SlidersHorizontal, UserRound } from 'lucide-react';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Card } from '../components/ui/Card';
import { useAppContext } from '../context/AppContext';
import { WorkspaceSettings } from '../types';

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

type SettingsSection = 'profile' | 'preferences' | 'catalog' | 'team';

export default function Configuracoes() {
  const { state, updateSettings } = useAppContext();
  const [draft, setDraft] = useState<WorkspaceSettings>(state.settings);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<SettingsSection>('profile');

  useEffect(() => {
    setDraft(state.settings);
  }, [state.settings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await wait(220);
      updateSettings(draft);
    } finally {
      setIsSaving(false);
    }
  };

  const sections: Array<{ id: SettingsSection; title: string; description: string; icon: React.ReactNode }> = [
    {
      id: 'profile',
      title: 'Perfil',
      description: 'Dados do usuario e ownership principal',
      icon: <UserRound className="h-4 w-4" />,
    },
    {
      id: 'preferences',
      title: 'Preferencias',
      description: 'Rotina, timezone e agenda do workspace',
      icon: <Bell className="h-4 w-4" />,
    },
    {
      id: 'catalog',
      title: 'Catalogo',
      description: 'Canais e tipos habilitados',
      icon: <SlidersHorizontal className="h-4 w-4" />,
    },
    {
      id: 'team',
      title: 'Equipe',
      description: 'Responsaveis disponiveis na operacao',
      icon: <Settings2 className="h-4 w-4" />,
    },
  ];

  const activeChannels = draft.channels.filter((channel) => channel.enabled).length;
  const activeContentTypes = draft.contentTypes.filter((type) => type.enabled).length;

  return (
    <div className="space-y-8">
      <OperationalHero
        eyebrow="Painel do workspace"
        title="Configuracoes"
        description="Gerencie o ambiente por area, com uma navegacao lateral clara para perfil, rotina, catalogo operacional e equipe."
        action={
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-full bg-white px-6 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90 disabled:cursor-wait disabled:opacity-70"
          >
            {isSaving ? 'Salvando...' : 'Salvar configuracoes'}
          </button>
        }
        metrics={[
          {
            label: 'Responsaveis',
            value: state.users.length,
            description: 'Pessoas ativas na rotina e ownership do workspace.',
          },
          {
            label: 'Canais ativos',
            value: activeChannels,
            description: 'Redes e canais habilitados para a operacao.',
            tone: 'accent',
          },
          {
            label: 'Tipos ativos',
            value: activeContentTypes,
            description: 'Formatos preparados para briefing e producao.',
          },
        ]}
        aside={
          <>
            <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Workspace</p>
              <h2 className="mt-3 text-2xl font-light text-[var(--color-ink)]">{draft.profileName}</h2>
              <p className="mt-2 text-sm text-[var(--color-text-muted)]">{draft.profileEmail}</p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">{draft.role}</p>
            </div>

            <div className="rounded-[32px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-[0_18px_44px_rgba(173,130,43,0.12)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Rotina</p>
              <p className="mt-3 text-sm text-[var(--color-text-muted)]">Timezone: {draft.timezone}</p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">Digest diario: {draft.notificationDigest}</p>
            </div>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="rounded-[24px] bg-[var(--color-surface)] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Resumo</p>
              <h2 className="mt-3 text-2xl font-light text-[var(--color-ink)]">{state.users.length}</h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">Responsaveis ativos no workspace</p>
            </div>

            <div className="mt-5 space-y-2">
              {sections.map((section) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full rounded-[22px] px-4 py-4 text-left transition ${
                    activeSection === section.id ? 'bg-[var(--color-ink)] text-white' : 'bg-[var(--color-surface)] text-[var(--color-ink)] hover:bg-[var(--color-surface)]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`rounded-full p-2 ${activeSection === section.id ? 'bg-white/10' : 'bg-white'}`}>{section.icon}</span>
                    <div>
                      <p className="font-medium">{section.title}</p>
                      <p className={`mt-1 text-xs ${activeSection === section.id ? 'text-white/65' : 'text-[var(--color-text-muted)]'}`}>{section.description}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </aside>

        <div className="space-y-5">
          {activeSection === 'profile' ? (
            <Card>
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                  <UserRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-medium text-[var(--color-ink)]">Perfil do usuario</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Informacoes basicas do workspace e do responsavel principal.</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Nome</span>
                  <input
                    value={draft.profileName}
                    onChange={(event) => setDraft((current) => ({ ...current, profileName: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Email</span>
                  <input
                    value={draft.profileEmail}
                    onChange={(event) => setDraft((current) => ({ ...current, profileEmail: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Cargo</span>
                  <input
                    value={draft.role}
                    onChange={(event) => setDraft((current) => ({ ...current, role: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
              </div>
            </Card>
          ) : null}

          {activeSection === 'preferences' ? (
            <Card>
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-medium text-[var(--color-ink)]">Preferencias operacionais</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Ajustes que afetam calendario e rotina do time.</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Timezone</span>
                  <input
                    value={draft.timezone}
                    onChange={(event) => setDraft((current) => ({ ...current, timezone: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Digest diario</span>
                  <input
                    type="time"
                    value={draft.notificationDigest}
                    onChange={(event) => setDraft((current) => ({ ...current, notificationDigest: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Inicio da semana</span>
                  <select
                    value={draft.weekStartsOn}
                    onChange={(event) => setDraft((current) => ({ ...current, weekStartsOn: event.target.value as WorkspaceSettings['weekStartsOn'] }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  >
                    <option value="monday">Segunda-feira</option>
                    <option value="sunday">Domingo</option>
                  </select>
                </label>
              </div>
            </Card>
          ) : null}

          {activeSection === 'catalog' ? (
            <Card>
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                  <SlidersHorizontal className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-medium text-[var(--color-ink)]">Canais e tipos de conteudo</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Deixe a estrutura pronta para expandir sem refatorar o dominio.</p>
                </div>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Canais</h3>
                  <div className="mt-4 space-y-3">
                    {draft.channels.map((channel) => (
                      <label key={channel.id} className="flex items-center justify-between rounded-[20px] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-ink)]">
                        <span>{channel.label}</span>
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
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">Tipos de conteudo</h3>
                  <div className="mt-4 space-y-3">
                    {draft.contentTypes.map((type) => (
                      <label key={type.id} className="flex items-center justify-between rounded-[20px] bg-[var(--color-surface)] px-4 py-3 text-sm text-[var(--color-ink)]">
                        <span>{type.label}</span>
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
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ) : null}

          {activeSection === 'team' ? (
            <Card>
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                  <Settings2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-medium text-[var(--color-ink)]">Equipe e responsaveis</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Base de usuarios preparada para distribuicao de tarefas e ownership.</p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {state.users.map((user) => (
                  <div key={user.id} className="flex items-center justify-between rounded-[22px] bg-[var(--color-surface)] p-4">
                    <div className="flex items-center gap-3">
                      {user.avatarUrl ? <img src={user.avatarUrl} alt={user.name} className="h-11 w-11 rounded-full object-cover" /> : null}
                      <div>
                        <p className="font-medium text-[var(--color-ink)]">{user.name}</p>
                        <p className="text-sm text-[var(--color-text-muted)]">{user.role}</p>
                      </div>
                    </div>
                    <p className="text-sm text-[var(--color-text-muted)]">{user.email}</p>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}


