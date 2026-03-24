import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Building2, FolderKanban, ShieldCheck, UserRound, Users2 } from 'lucide-react';
import { OperationalHero } from '../components/layout/OperationalHero';
import { ReauthenticationModal } from '../components/ui/ReauthenticationModal';
import { useAppContext } from '../context/AppContext';
import { useAuthContext } from '../context/AuthContext';
import { WorkspaceSettings } from '../types';
import { buildWorkspaceSlug } from '../data/workspaceRepository';
import { WORKSPACE_ROLE_LABELS } from '../utils/format';
import { canManageWorkspaceSettings, canViewWorkspaceInvites } from '../utils/workspaceAccess';
import { getDefaultEnabledModules } from '../utils/workspaceMode';
import {
  type SettingsSection,
  type PendingSensitiveAction,
  buildProfileDraft,
  wait,
} from './settings/settingsShared';
import { WorkspaceSection } from './settings/WorkspaceSection';
import { TeamSection } from './settings/TeamSection';
import { ProfileSection } from './settings/ProfileSection';
import { PreferencesSection } from './settings/PreferencesSection';
import { CatalogSection } from './settings/CatalogSection';

export default function Configuracoes() {
  const {
    state,
    currentUser,
    currentWorkspaceId,
    currentWorkspaceRole,
    availableWorkspaces,
    workspaceInvitations,
    incomingInvitations,
    updateWorkspace,
    updateSettings,
    notify,
  } = useAppContext();
  const { isEnabled: authEnabled, updateProfile, verifySensitiveAction } = useAuthContext();

  const [draft, setDraft] = useState<WorkspaceSettings>(state.settings);
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<SettingsSection>('workspace');
  const [pendingSensitiveAction, setPendingSensitiveAction] = useState<PendingSensitiveAction | null>(null);
  const [isConfirmingSensitiveAction, setIsConfirmingSensitiveAction] = useState(false);

  useEffect(() => {
    setDraft(state.settings);
  }, [state.settings]);

  useEffect(() => {
    setPendingSensitiveAction(null);
    setIsConfirmingSensitiveAction(false);
  }, [currentUser?.id]);

  const currentWorkspace = availableWorkspaces.find((item) => item.workspace.id === currentWorkspaceId)?.workspace ?? state.workspace;
  const canEditWorkspaceSettings = currentWorkspaceRole == null || canManageWorkspaceSettings(currentWorkspaceRole);

  const activeMembers = useMemo(
    () =>
      state.memberships
        .filter((membership) => !membership.archivedAt)
        .map((membership) => ({
          membership,
          user: state.users.find((user) => user.id === membership.userId),
        }))
        .sort((left, right) => {
          if (left.membership.role === 'admin' && right.membership.role !== 'admin') return -1;
          if (left.membership.role !== 'admin' && right.membership.role === 'admin') return 1;
          return (left.user?.name ?? '').localeCompare(right.user?.name ?? '');
        }),
    [state.memberships, state.users],
  );

  const pendingWorkspaceInvitations = useMemo(
    () => workspaceInvitations.filter((invitation) => invitation.status === 'pending' || invitation.status === 'expired'),
    [workspaceInvitations],
  );

  const profileDraft = useMemo(() => buildProfileDraft(currentUser, state.settings), [currentUser, state.settings]);
  const normalizedProfileDraft = {
    name: profileDraft.name.trim(),
    email: profileDraft.email.trim(),
    role: profileDraft.role.trim(),
  };
  const hasProfileChanges = Boolean(
    currentUser &&
      (normalizedProfileDraft.name !== currentUser.name ||
        normalizedProfileDraft.email !== currentUser.email ||
        normalizedProfileDraft.role !== currentUser.role),
  );
  const nextSettingsDraft =
    draft.profileName === normalizedProfileDraft.name &&
    draft.profileEmail === normalizedProfileDraft.email &&
    draft.role === normalizedProfileDraft.role
      ? draft
      : {
          ...draft,
          profileName: normalizedProfileDraft.name,
          profileEmail: normalizedProfileDraft.email,
          role: normalizedProfileDraft.role,
        };
  const hasSettingsChanges = JSON.stringify(nextSettingsDraft) !== JSON.stringify(state.settings);
  const hasPendingChanges = hasProfileChanges || hasSettingsChanges;
  const saveButtonLabel = isSaving ? 'Salvando...' : 'Salvar alterações';
  const sectionSaveButtonLabel = isSaving ? 'Salvando seção...' : 'Salvar seção';

  const sections: Array<{ id: SettingsSection; title: string; description: string; icon: React.ReactNode }> = [
    {
      id: 'workspace',
      title: 'Workspaces',
      description: 'Troca de ambiente, criação e convites recebidos por você',
      icon: <Building2 className="h-4 w-4" />,
    },
    {
      id: 'team',
      title: 'Equipe',
      description: 'Membros, papéis e fila de convites do workspace atual',
      icon: <Users2 className="h-4 w-4" />,
    },
    {
      id: 'profile',
      title: 'Perfil',
      description: 'Dados do usuário e responsável principal',
      icon: <UserRound className="h-4 w-4" />,
    },
    {
      id: 'preferences',
      title: 'Preferências',
      description: 'Rotina, timezone e agenda do workspace',
      icon: <Bell className="h-4 w-4" />,
    },
    {
      id: 'catalog',
      title: 'Catálogo',
      description: 'Canais e tipos habilitados',
      icon: <FolderKanban className="h-4 w-4" />,
    },
  ];

  const executeSave = async () => {
    setIsSaving(true);
    try {
      await wait(220);
      let savedSomething = false;

      if (hasProfileChanges && authEnabled) {
        const updatedProfile = await updateProfile(normalizedProfileDraft);
        notify('Perfil atualizado.', 'success');
        savedSomething = true;
      }

      if (hasSettingsChanges) {
        if (!canEditWorkspaceSettings) {
          notify('Seu papel atual não pode alterar as configurações do workspace.', 'error');
        } else {
          setDraft(nextSettingsDraft);
          updateSettings(nextSettingsDraft);
          savedSomething = true;
        }
      }

      if (!savedSomething) {
        notify('Nenhuma alteração pendente para salvar.', 'info');
      }
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Não foi possível salvar as alterações.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async () => {
    await executeSave();
  };

  const closeSensitiveActionModal = () => {
    if (isConfirmingSensitiveAction) return;
    setPendingSensitiveAction(null);
  };

  const requestSensitiveAction = async (action: PendingSensitiveAction) => {
    if (!authEnabled) {
      await action.run();
      return;
    }

    setPendingSensitiveAction(action);
  };

  const handleSensitiveActionConfirmation = async (password: string) => {
    if (!pendingSensitiveAction) return;

    setIsConfirmingSensitiveAction(true);

    try {
      await verifySensitiveAction(password);
      await pendingSensitiveAction.run();
      setPendingSensitiveAction(null);
    } finally {
      setIsConfirmingSensitiveAction(false);
    }
  };

  const renderSectionSaveAction = () => (
    <div className="mt-6 flex flex-col gap-3 rounded-[24px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-[var(--color-ink)]">Salvar alterações</p>
        <p className="mt-1 text-sm text-[var(--color-text-muted)]">
          {hasPendingChanges
            ? 'Existem mudanças pendentes nesta página. Salve antes de sair da seção.'
            : 'Nenhuma alteração pendente nesta seção no momento.'}
        </p>
      </div>
      <button
        type="button"
        onClick={handleSave}
        disabled={isSaving || !hasPendingChanges}
        className="inline-flex items-center justify-center rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
      >
        {sectionSaveButtonLabel}
      </button>
    </div>
  );

  return (
    <div className="space-y-8">
      <OperationalHero
        eyebrow="Painel do workspace"
        title="Configurações"
        description="Controle acesso, troque de workspace, distribua papéis e mantenha a operação segura sem abrir o banco para a interface."
        action={
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving || !hasPendingChanges}
            className="rounded-full bg-white px-6 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white/90 disabled:cursor-wait disabled:opacity-70"
          >
            {saveButtonLabel}
          </button>
        }
        metrics={[
          {
            label: 'Workspaces',
            value: availableWorkspaces.length,
            description: 'Ambientes que o usuário autenticado consegue abrir.',
          },
          {
            label: 'Membros ativos',
            value: activeMembers.length,
            description: 'Equipe visível no workspace atualmente carregado.',
            tone: 'accent',
          },
          {
            label: 'Convites pendentes',
            value: pendingWorkspaceInvitations.length + incomingInvitations.length,
            description: 'Fila aberta para novos acessos e convites recebidos.',
          },
        ]}
        aside={
          <>
            <div className="rounded-[32px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-6 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Workspace atual</p>
              <h2 className="mt-3 text-2xl font-light text-[var(--color-ink)]">{currentWorkspace?.name ?? 'Workspace'}</h2>
              <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                Papel atual: {WORKSPACE_ROLE_LABELS[currentWorkspaceRole ?? 'viewer']}
              </p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                {activeMembers.length} membros ativos neste ambiente
              </p>
            </div>

            <div className="rounded-[32px] border border-[var(--color-info-border)] bg-[var(--color-info-soft)] p-6 shadow-[0_18px_44px_rgba(76,123,168,0.12)]">
              <div className="flex items-center gap-2 text-[var(--color-info-ink)]">
                <ShieldCheck className="h-4 w-4" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em]">Segurança</p>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--color-info-ink)]">
                Troca de workspace, convites e papéis agora passam por funções protegidas no Supabase, com RLS e validação de papel no banco.
              </p>
            </div>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="rounded-[30px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 shadow-[0_14px_40px_rgba(33,33,33,0.06)]">
            <div className="rounded-[24px] bg-[var(--color-surface)] p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Resumo</p>
              <h2 className="mt-3 text-2xl font-light text-[var(--color-ink)]">{availableWorkspaces.length}</h2>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">Workspaces acessíveis no login atual</p>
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
          {activeSection === 'workspace' && (
            <WorkspaceSection
              draft={draft}
              setDraft={setDraft}
              canEditWorkspaceSettings={canEditWorkspaceSettings}
              hasPendingChanges={hasPendingChanges}
              isSaving={isSaving}
              onSave={handleSave}
              requestSensitiveAction={requestSensitiveAction}
              renderSectionSaveAction={renderSectionSaveAction}
            />
          )}
          {activeSection === 'team' && (
            <TeamSection renderSectionSaveAction={renderSectionSaveAction} />
          )}
          {activeSection === 'profile' && (
            <ProfileSection renderSectionSaveAction={renderSectionSaveAction} />
          )}
          {activeSection === 'preferences' && (
            <PreferencesSection
              draft={draft}
              setDraft={setDraft}
              renderSectionSaveAction={renderSectionSaveAction}
            />
          )}
          {activeSection === 'catalog' && (
            <CatalogSection
              draft={draft}
              setDraft={setDraft}
              renderSectionSaveAction={renderSectionSaveAction}
            />
          )}
        </div>
      </div>

      <ReauthenticationModal
        open={Boolean(pendingSensitiveAction)}
        title={pendingSensitiveAction?.title ?? 'Confirmar acao sensivel'}
        description={
          pendingSensitiveAction?.description ??
          'Confirme sua senha para concluir esta operacao com seguranca.'
        }
        confirmLabel={pendingSensitiveAction?.confirmLabel ?? 'Confirmar'}
        isBusy={isConfirmingSensitiveAction}
        onClose={closeSensitiveActionModal}
        onConfirm={handleSensitiveActionConfirmation}
      />
    </div>
  );
}
