import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Bookmark, Building2, Check, FolderKanban, Globe, ImagePlus, Instagram, Linkedin, MessageSquare, Play, Settings2, ShieldCheck, Square, Trash2, Twitter, UserRound, Users2, Youtube } from 'lucide-react';
import { OperationalHero } from '../components/layout/OperationalHero';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { DatePicker } from '../components/forms/DatePicker';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { ReauthenticationModal } from '../components/ui/ReauthenticationModal';
import { useAppContext } from '../context/AppContext';
import { useAuthContext } from '../context/AuthContext';
import { WorkspaceInvitation, WorkspaceMode, WorkspaceRole, WorkspaceSettings } from '../types';
import { buildWorkspaceSlug } from '../data/workspaceRepository';
import {
  WORKSPACE_INVITATION_STATUS_LABELS,
  WORKSPACE_ROLE_LABELS,
  formatDateTime,
  getInitials,
} from '../utils/format';
import {
  canChangeWorkspaceRole,
  canInviteWorkspaceRole,
  canManageWorkspaceSettings,
  canRemoveWorkspaceMember,
  canViewWorkspaceInvites,
} from '../utils/workspaceAccess';
import {
  getDefaultEnabledModules,
  WORKSPACE_MODE_DESCRIPTIONS,
  WORKSPACE_MODE_LABELS,
  WORKSPACE_MODULE_LABELS,
} from '../utils/workspaceMode';

type SettingsSection = 'workspace' | 'profile' | 'preferences' | 'catalog' | 'team';
type ProfileDraft = {
  name: string;
  email: string;
  role: string;
};

type PendingSensitiveAction = {
  title: string;
  description: string;
  confirmLabel: string;
  run: () => Promise<void>;
};

const MAX_PROFILE_AVATAR_FILE_BYTES = 300_000;
const MAX_PROFILE_AVATAR_DATA_URL_LENGTH = 200_000;

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (result.length > MAX_PROFILE_AVATAR_DATA_URL_LENGTH) {
        reject(new Error('A foto de perfil ficou grande demais. Use uma imagem menor.'));
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error('Não foi possível processar a imagem.'));
    reader.readAsDataURL(file);
  });
}

function getRoleTone(role: WorkspaceRole) {
  if (role === 'admin') return 'blue' as const;
  if (role === 'manager') return 'green' as const;
  return 'slate' as const;
}

function getInvitationTone(status: 'pending' | 'accepted' | 'revoked' | 'expired') {
  if (status === 'accepted') return 'green' as const;
  if (status === 'pending') return 'blue' as const;
  if (status === 'expired') return 'amber' as const;
  return 'slate' as const;
}

function buildProfileDraft(
  currentUser?: {
    name?: string;
    email?: string;
    role?: string;
  } | null,
  settings?: WorkspaceSettings,
): ProfileDraft {
  return {
    name: currentUser?.name ?? settings?.profileName ?? '',
    email: currentUser?.email ?? settings?.profileEmail ?? '',
    role: currentUser?.role ?? settings?.role ?? '',
  };
}

export default function Configuracoes() {
  const {
    state,
    currentUser,
    currentWorkspaceId,
    currentWorkspaceRole,
    availableWorkspaces,
    workspaceInvitations,
    incomingInvitations,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    switchWorkspace,
    inviteWorkspaceMember,
    acceptWorkspaceInvitation,
    revokeWorkspaceInvitation,
    updateWorkspaceMemberRole,
    archiveWorkspaceMember,
    updateSettings,
    isWorkspaceSwitching,
    notify,
    browserNotificationsEnabled,
    browserNotificationPermission,
    setBrowserNotificationsEnabled,
  } = useAppContext();
  const { isEnabled: authEnabled, updateProfile, verifySensitiveAction } = useAuthContext();

  const [draft, setDraft] = useState<WorkspaceSettings>(state.settings);
  const [profileDraft, setProfileDraft] = useState<ProfileDraft>(() => buildProfileDraft(currentUser, state.settings));
  const [isSaving, setIsSaving] = useState(false);
  const [activeSection, setActiveSection] = useState<SettingsSection>('workspace');
  const [workspaceName, setWorkspaceName] = useState('');
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('social_media');
  const [workspaceIdentityName, setWorkspaceIdentityName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>('editor');
  const [isCreatingWorkspace, setIsCreatingWorkspace] = useState(false);
  const [isSubmittingInvite, setIsSubmittingInvite] = useState(false);
  const [reopeningInvitationId, setReopeningInvitationId] = useState<string | null>(null);
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | undefined>(currentUser?.avatarUrl);
  const [isDeleteWorkspaceModalOpen, setIsDeleteWorkspaceModalOpen] = useState(false);
  const [deleteWorkspaceNameConfirmation, setDeleteWorkspaceNameConfirmation] = useState('');
  const [deleteWorkspaceActionConfirmation, setDeleteWorkspaceActionConfirmation] = useState('');
  const [isDeletingWorkspace, setIsDeletingWorkspace] = useState(false);
  const [pendingSensitiveAction, setPendingSensitiveAction] = useState<PendingSensitiveAction | null>(null);
  const [isConfirmingSensitiveAction, setIsConfirmingSensitiveAction] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(state.settings);
  }, [state.settings]);

  useEffect(() => {
    setAvatarPreviewUrl(currentUser?.avatarUrl);
  }, [currentUser?.avatarUrl]);

  useEffect(() => {
    setProfileDraft(buildProfileDraft(currentUser, state.settings));
  }, [currentUser, state.settings]);

  useEffect(() => {
    setWorkspaceMode(state.settings.workspaceMode);
  }, [state.settings.workspaceMode]);

  useEffect(() => {
    setIsDeleteWorkspaceModalOpen(false);
    setDeleteWorkspaceNameConfirmation('');
    setDeleteWorkspaceActionConfirmation('');
    setIsDeletingWorkspace(false);
  }, [currentWorkspaceId]);

  useEffect(() => {
    setPendingSensitiveAction(null);
    setIsConfirmingSensitiveAction(false);
  }, [currentUser?.id]);

  const currentWorkspace = availableWorkspaces.find((item) => item.workspace.id === currentWorkspaceId)?.workspace ?? state.workspace;

  useEffect(() => {
    setWorkspaceIdentityName(currentWorkspace?.name ?? '');
  }, [currentWorkspace?.id, currentWorkspace?.name]);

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

  const canManageInvitations = canViewWorkspaceInvites(currentWorkspaceRole);
  const canCreateSelectedInvitation = canInviteWorkspaceRole(currentWorkspaceRole, inviteRole);
  const canEditWorkspaceSettings = currentWorkspaceRole == null || canManageWorkspaceSettings(currentWorkspaceRole);
  const currentWorkspaceCreator =
    currentWorkspace?.createdById != null
      ? state.users.find((user) => user.id === currentWorkspace.createdById)
      : undefined;
  const currentWorkspaceCreatorLabel = currentWorkspace
    ? currentWorkspace.createdById === currentUser?.id
      ? 'Voce'
      : currentWorkspaceCreator?.name ?? 'criador original'
    : 'criador original';
  const deleteConfirmationKeyword = 'EXCLUIR';
  const isCurrentWorkspaceCreator = Boolean(currentWorkspace && currentWorkspace.createdById === currentUser?.id);
  const canDeleteCurrentWorkspace = Boolean(authEnabled && currentWorkspace && isCurrentWorkspaceCreator);
  const isDeleteConfirmationReady = Boolean(
    currentWorkspace &&
      deleteWorkspaceNameConfirmation.trim() === currentWorkspace.name.trim() &&
      deleteWorkspaceActionConfirmation.trim().toUpperCase() === deleteConfirmationKeyword,
  );
  const normalizedProfileDraft = {
    name: profileDraft.name.trim(),
    email: profileDraft.email.trim(),
    role: profileDraft.role.trim(),
  };
  const normalizedWorkspaceIdentityName = workspaceIdentityName.trim();
  const workspaceSlugPreview = normalizedWorkspaceIdentityName
    ? buildWorkspaceSlug(normalizedWorkspaceIdentityName)
    : currentWorkspace?.slug ?? 'workspace';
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
  const hasProfileChanges = Boolean(
    currentUser &&
      (
        normalizedProfileDraft.name !== currentUser.name ||
        normalizedProfileDraft.email !== currentUser.email ||
        normalizedProfileDraft.role !== currentUser.role
      ),
  );
  const hasWorkspaceIdentityChanges = Boolean(
    currentWorkspace &&
      normalizedWorkspaceIdentityName &&
      normalizedWorkspaceIdentityName !== currentWorkspace.name.trim(),
  );
  const hasSettingsChanges = JSON.stringify(nextSettingsDraft) !== JSON.stringify(state.settings);
  const hasPendingChanges = hasProfileChanges || hasSettingsChanges || hasWorkspaceIdentityChanges;
  const saveButtonLabel = isSaving ? 'Salvando...' : 'Salvar alterações';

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

  const applyWorkspaceModeToDraft = (nextMode: WorkspaceMode) => {
    setDraft((current) => ({
      ...current,
      workspaceMode: nextMode,
      enabledModules: getDefaultEnabledModules(nextMode),
    }));
  };

  const executeSave = async () => {
    setIsSaving(true);
    try {
      await wait(220);
      let savedSomething = false;

      if (hasProfileChanges && authEnabled) {
        const updatedProfile = await updateProfile(normalizedProfileDraft);
        setProfileDraft({
          name: updatedProfile.name,
          email: updatedProfile.email,
          role: updatedProfile.role,
        });
        setAvatarPreviewUrl(updatedProfile.avatarUrl);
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

      if (hasWorkspaceIdentityChanges) {
        if (!canEditWorkspaceSettings || !currentWorkspace) {
          notify('Seu papel atual nao pode editar a identidade do workspace.', 'error');
        } else {
          await updateWorkspace(currentWorkspace.id, normalizedWorkspaceIdentityName);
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

  const handleCreateWorkspace = async () => {
    if (!workspaceName.trim()) return;
    setIsCreatingWorkspace(true);
    try {
      const nextId = await createWorkspace({ name: workspaceName.trim(), mode: workspaceMode });
      if (nextId) {
        setWorkspaceName('');
        setWorkspaceMode(state.settings.workspaceMode);
        setActiveSection('workspace');
      }
    } finally {
      setIsCreatingWorkspace(false);
    }
  };

  const handleInvite = async () => {
    if (!inviteEmail.trim() || !canCreateSelectedInvitation) return;

    setIsSubmittingInvite(true);
    try {
      const invitationId = await inviteWorkspaceMember({
        email: inviteEmail.trim(),
        role: inviteRole,
      });
      if (invitationId) {
        setInviteEmail('');
        setInviteRole('editor');
      }
    } finally {
      setIsSubmittingInvite(false);
    }
  };

  const handleReopenInvitation = async (invitation: WorkspaceInvitation) => {
    setReopeningInvitationId(invitation.id);
    try {
      await inviteWorkspaceMember({
        email: invitation.email,
        role: invitation.role,
      });
    } finally {
      setReopeningInvitationId(null);
    }
  };

  const resetDeleteWorkspaceFlow = () => {
    setIsDeleteWorkspaceModalOpen(false);
    setDeleteWorkspaceNameConfirmation('');
    setDeleteWorkspaceActionConfirmation('');
  };

  const closeDeleteWorkspaceModal = () => {
    if (isDeletingWorkspace) return;
    resetDeleteWorkspaceFlow();
  };

  const handleDeleteWorkspace = async () => {
    if (!currentWorkspace || !isDeleteConfirmationReady) return;

    await requestSensitiveAction({
      title: 'Confirmar exclusao permanente',
      description:
        'Excluir um workspace remove o ambiente de forma permanente. Confirme sua senha antes de continuar com essa destruicao de dados.',
      confirmLabel: 'Confirmar exclusao',
      run: async () => {
        setIsDeletingWorkspace(true);
        try {
          await deleteWorkspace(currentWorkspace.id);
          resetDeleteWorkspaceFlow();
        } finally {
          setIsDeletingWorkspace(false);
        }
      },
    });
  };

  const handleAvatarFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      notify('Selecione um arquivo de imagem válido.', 'error');
      return;
    }

    if (file.size > MAX_PROFILE_AVATAR_FILE_BYTES) {
      notify('A imagem precisa ter até 300 KB.', 'error');
      return;
    }

    const previousAvatarUrl = currentUser?.avatarUrl;
    setIsUpdatingAvatar(true);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setAvatarPreviewUrl(dataUrl);
      await updateProfile({ avatarUrl: dataUrl });
      notify('Foto de perfil atualizada.', 'success');
    } catch (error) {
      setAvatarPreviewUrl(previousAvatarUrl);
      notify(error instanceof Error ? error.message : 'Não foi possível atualizar a foto.', 'error');
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  const handleRemoveAvatar = async () => {
    const previousAvatarUrl = currentUser?.avatarUrl;
    setIsUpdatingAvatar(true);
    setAvatarPreviewUrl(undefined);

    try {
      await updateProfile({ avatarUrl: null });
      notify('Foto de perfil removida.', 'info');
    } catch (error) {
      setAvatarPreviewUrl(previousAvatarUrl);
      notify(error instanceof Error ? error.message : 'Não foi possível remover a foto.', 'error');
    } finally {
      setIsUpdatingAvatar(false);
    }
  };

  const activeChannels = draft.channels.filter((channel) => channel.enabled).length;
  const activeContentTypes = draft.contentTypes.filter((type) => type.enabled).length;
  const enabledModuleLabels = draft.enabledModules.map((moduleId) => WORKSPACE_MODULE_LABELS[moduleId]);
  const showContentCatalog = draft.enabledModules.includes('contents');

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
        {saveButtonLabel}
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
          {activeSection === 'workspace' ? (
            <>
              <Card>
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-medium text-[var(--color-ink)]">Troca e criação de workspaces</h2>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Selecione outro ambiente sem misturar dados, ou abra um workspace novo com administração própria.</p>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_320px]">
                  <div className="space-y-3">
                    {availableWorkspaces.map((item) => {
                      const isActive = item.workspace.id === currentWorkspaceId;
                      return (
                        <div
                          key={item.workspace.id}
                          className={`rounded-[24px] border p-4 transition ${
                            isActive
                              ? 'border-[var(--color-ink)] bg-[var(--color-surface-soft)] shadow-sm'
                              : 'border-[var(--color-border-soft)] bg-white'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <p className="text-lg font-semibold text-[var(--color-ink)]">{item.workspace.name}</p>
                                <Badge tone={getRoleTone(item.membership.role)}>{WORKSPACE_ROLE_LABELS[item.membership.role]}</Badge>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => void switchWorkspace(item.workspace.id)}
                              disabled={isActive || isWorkspaceSwitching}
                              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                                isActive
                                  ? 'bg-[var(--color-ink)] text-white'
                                  : 'border border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]'
                              }`}
                            >
                              {isActive ? 'Ativo agora' : 'Trocar workspace'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="rounded-[26px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Novo workspace</p>
                    <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">
                      Cria um ambiente isolado no banco, com membership de admin para o usuário atual e configurações iniciais próprias.
                    </p>
                    <label className="mt-5 block space-y-2 text-sm font-medium text-[var(--color-ink)]">
                      <span>Perfil operacional</span>
                      <select
                        value={workspaceMode}
                        onChange={(event) => setWorkspaceMode(event.target.value as WorkspaceMode)}
                        className="w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                      >
                        {(['social_media', 'filmmaker', 'hybrid'] as WorkspaceMode[]).map((mode) => (
                          <option key={mode} value={mode}>
                            {WORKSPACE_MODE_LABELS[mode]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">
                      {WORKSPACE_MODE_DESCRIPTIONS[workspaceMode]}
                    </p>
                    <label className="mt-5 block space-y-2 text-sm font-medium text-[var(--color-ink)]">
                      <span>Nome do workspace</span>
                      <input
                        value={workspaceName}
                        onChange={(event) => setWorkspaceName(event.target.value)}
                        placeholder="Ex.: Operação TechWave"
                        className="w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => void handleCreateWorkspace()}
                      disabled={!workspaceName.trim() || isCreatingWorkspace}
                      className="mt-4 rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {isCreatingWorkspace ? 'Criando...' : 'Criar workspace'}
                    </button>
                  </div>
                </div>
                <div className="mt-6 rounded-[26px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Modo do workspace atual</p>
                      <h3 className="mt-3 text-lg font-semibold text-[var(--color-ink)]">{WORKSPACE_MODE_LABELS[draft.workspaceMode]}</h3>
                      <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--color-text-muted)]">
                        {WORKSPACE_MODE_DESCRIPTIONS[draft.workspaceMode]}
                      </p>
                    </div>
                    <label className="min-w-[220px] space-y-2 text-sm font-medium text-[var(--color-ink)]">
                      <span>Trocar perfil</span>
                      <select
                        value={draft.workspaceMode}
                        disabled={!canEditWorkspaceSettings}
                        onChange={(event) => applyWorkspaceModeToDraft(event.target.value as WorkspaceMode)}
                        className="w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-ink)] disabled:cursor-not-allowed disabled:bg-[var(--color-surface)]"
                      >
                        {(['social_media', 'filmmaker', 'hybrid'] as WorkspaceMode[]).map((mode) => (
                          <option key={mode} value={mode}>
                            {WORKSPACE_MODE_LABELS[mode]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
                    <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                      <span>Nome do workspace</span>
                      <input
                        value={workspaceIdentityName}
                        disabled={!canEditWorkspaceSettings}
                        onChange={(event) => setWorkspaceIdentityName(event.target.value)}
                        placeholder="Ex.: Operacao TechWave"
                        className="w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-ink)] disabled:cursor-not-allowed disabled:bg-[var(--color-surface)]"
                      />
                    </label>
                    <div className="rounded-[22px] border border-[var(--color-border-soft)] bg-white/70 p-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Slug gerado</p>
                      <p className="mt-2 break-all text-sm font-medium text-[var(--color-ink)]">{workspaceSlugPreview}</p>
                      <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">
                        O slug acompanha o nome ao salvar e evita colisoes automaticamente.
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {enabledModuleLabels.map((label) => (
                      <React.Fragment key={label}>
                        <Badge tone="blue">{label}</Badge>
                      </React.Fragment>
                    ))}
                  </div>

                  {renderSectionSaveAction()}
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-[var(--color-danger-soft)] p-3 text-[var(--color-danger-ink)]">
                    <Trash2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-medium text-[var(--color-ink)]">Zona de risco</h2>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      A exclusao do workspace remove permanentemente membros, projetos, clientes, tarefas, arquivos e convites vinculados.
                    </p>
                  </div>
                </div>

                <div className="mt-6 rounded-[28px] border border-[var(--color-danger-border)] bg-[linear-gradient(135deg,rgba(255,245,242,1),rgba(255,255,255,1))] p-6 shadow-[0_18px_44px_rgba(179,80,53,0.08)]">
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                    <div className="space-y-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-danger-ink)]">Workspace atual</p>
                        <h3 className="mt-3 text-2xl font-semibold text-[var(--color-ink)]">{currentWorkspace?.name ?? 'Workspace'}</h3>
                      </div>
                      <div className="space-y-1 text-sm leading-6 text-[var(--color-text-muted)]">
                        <p>Criado por {currentWorkspaceCreatorLabel}.</p>
                        <p>Admins e managers nao podem excluir este workspace se nao forem os criadores.</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsDeleteWorkspaceModalOpen(true)}
                      disabled={!canDeleteCurrentWorkspace || isWorkspaceSwitching || isDeletingWorkspace || !currentWorkspace}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--color-danger-border)] bg-white px-5 py-3 text-sm font-medium text-[var(--color-danger-ink)] transition hover:bg-[var(--color-danger-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                      Excluir workspace
                    </button>
                  </div>

                  <div className="mt-5 rounded-[22px] border border-[var(--color-border-soft)] bg-white/80 p-4 text-sm leading-6 text-[var(--color-text-muted)]">
                    {!authEnabled
                      ? 'A exclusao permanente do workspace exige sessao autenticada.'
                      : isCurrentWorkspaceCreator
                        ? 'Somente voce, como criador deste workspace, pode concluir a exclusao.'
                        : 'Somente o criador original pode excluir este workspace. Seu papel atual nao libera essa acao.'}
                  </div>
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-medium text-[var(--color-ink)]">Convites recebidos</h2>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Aceite acessos pendentes usando o email autenticado no momento.</p>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {incomingInvitations.length ? (
                    incomingInvitations.map((invitation) => (
                      <div key={invitation.id} className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[var(--color-ink)]">{invitation.workspaceName ?? invitation.workspaceSlug ?? 'Workspace'}</p>
                            <Badge tone={getRoleTone(invitation.role)}>{WORKSPACE_ROLE_LABELS[invitation.role]}</Badge>
                            <Badge tone={getInvitationTone(invitation.status)}>{WORKSPACE_INVITATION_STATUS_LABELS[invitation.status]}</Badge>
                          </div>
                          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            {invitation.email} • convite criado em {formatDateTime(invitation.invitedAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void acceptWorkspaceInvitation(invitation.id)}
                          className="rounded-full bg-[var(--color-ink)] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-black"
                        >
                          Aceitar convite
                        </button>
                      </div>
                    ))
                  ) : (
                    <EmptyState
                      title="Sem convites recebidos"
                      description="Quando outro workspace convidar o email autenticado, o aceite vai aparecer aqui."
                    />
                  )}
                </div>
              </Card>
            </>
          ) : null}
          {activeSection === 'team' ? (
            <>
              <Card>
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                    <Users2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-medium text-[var(--color-ink)]">Membros e papéis</h2>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Cada alteração de papel e remoção passa por validação no banco para impedir escalada indevida e manter pelo menos um admin ativo.</p>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  {activeMembers.map(({ membership, user }) => {
                    const isSelf = membership.userId === currentUser?.id;
                    const canEditRole = canChangeWorkspaceRole(currentWorkspaceRole, membership.role, membership.role);
                    const canRemove = canRemoveWorkspaceMember(currentWorkspaceRole, membership.role);

                    return (
                      <div key={membership.id} className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[var(--color-border-soft)] bg-white p-4">
                        <div className="flex items-center gap-3">
                          {user?.avatarUrl ? (
                            <img src={user.avatarUrl} alt={user.name} className="h-12 w-12 rounded-full object-cover" />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-soft)] text-sm font-semibold text-[var(--color-ink)]">
                              {getInitials(user?.name ?? membership.userId)}
                            </div>
                          )}
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-semibold text-[var(--color-ink)]">{user?.name ?? membership.userId}</p>
                              <Badge tone={getRoleTone(membership.role)}>{WORKSPACE_ROLE_LABELS[membership.role]}</Badge>
                              {isSelf ? <Badge tone="amber">Você</Badge> : null}
                            </div>
                            <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                              {user?.email ?? 'Email indisponível'} • entrou em {formatDateTime(membership.joinedAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            value={membership.role}
                            disabled={!canEditRole}
                            onChange={(event) =>
                              void updateWorkspaceMemberRole(membership.id, event.target.value as WorkspaceRole)
                            }
                            className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2.5 text-sm outline-none transition focus:border-[var(--color-ink)] disabled:cursor-not-allowed disabled:bg-[var(--color-surface)]"
                          >
                            {(['admin', 'manager', 'editor', 'contributor', 'viewer'] as WorkspaceRole[]).map((role) => (
                              <option
                                key={role}
                                value={role}
                                disabled={!canChangeWorkspaceRole(currentWorkspaceRole, membership.role, role)}
                              >
                                {WORKSPACE_ROLE_LABELS[role]}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => void archiveWorkspaceMember(membership.id)}
                            disabled={!canRemove}
                            className="rounded-full border border-[var(--color-danger-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-danger-ink)] transition hover:bg-[var(--color-danger-soft)] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            Remover
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>

              <Card>
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-medium text-[var(--color-ink)]">Convites e fila de acesso</h2>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Somente papéis com permissão de gestão conseguem abrir novos acessos neste workspace.</p>
                  </div>
                </div>

                {canManageInvitations ? (
                  <div className="mt-6 grid gap-4 rounded-[24px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 lg:grid-cols-[minmax(0,1fr)_190px_auto]">
                    <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                      <span>Email do membro</span>
                      <input
                        value={inviteEmail}
                        onChange={(event) => setInviteEmail(event.target.value)}
                        placeholder="time@cliente.com"
                        className="w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                      />
                    </label>
                    <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                      <span>Papel</span>
                      <select
                        value={inviteRole}
                        onChange={(event) => setInviteRole(event.target.value as WorkspaceRole)}
                        className="w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                      >
                        {(['admin', 'manager', 'editor', 'contributor', 'viewer'] as WorkspaceRole[]).map((role) => (
                          <option
                            key={role}
                            value={role}
                            disabled={!canInviteWorkspaceRole(currentWorkspaceRole, role)}
                          >
                            {WORKSPACE_ROLE_LABELS[role]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={() => void handleInvite()}
                        disabled={!inviteEmail.trim() || !canCreateSelectedInvitation || isSubmittingInvite}
                        className="w-full rounded-full bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isSubmittingInvite ? 'Enviando...' : 'Convidar membro'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 rounded-[24px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5 text-sm leading-6 text-[var(--color-text-muted)]">
                    O papel atual pode consultar equipe, mas não consegue abrir ou revogar convites neste workspace.
                  </div>
                )}

                <div className="mt-6 space-y-3">
                  {pendingWorkspaceInvitations.length ? (
                    pendingWorkspaceInvitations.map((invitation) => (
                      <div key={invitation.id} className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[var(--color-border-soft)] bg-white p-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[var(--color-ink)]">{invitation.email}</p>
                            <Badge tone={getRoleTone(invitation.role)}>{WORKSPACE_ROLE_LABELS[invitation.role]}</Badge>
                            <Badge tone={getInvitationTone(invitation.status)}>{WORKSPACE_INVITATION_STATUS_LABELS[invitation.status]}</Badge>
                          </div>
                          <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                            Criado em {formatDateTime(invitation.invitedAt)}
                            {invitation.invitedByName ? ` • por ${invitation.invitedByName}` : ''}
                          </p>
                        </div>
                        {invitation.status === 'pending' ? (
                          <button
                            type="button"
                            onClick={() => void revokeWorkspaceInvitation(invitation.id)}
                            disabled={!canInviteWorkspaceRole(currentWorkspaceRole, invitation.role)}
                            className="rounded-full border border-[var(--color-border)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Revogar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleReopenInvitation(invitation)}
                            disabled={
                              !canInviteWorkspaceRole(currentWorkspaceRole, invitation.role) ||
                              reopeningInvitationId === invitation.id
                            }
                            className="rounded-full border border-[var(--color-ink)] px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {reopeningInvitationId === invitation.id ? 'Reabrindo...' : 'Reabrir'}
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <EmptyState
                      title="Sem convites na fila"
                      description="Os convites pendentes ou expirados deste workspace aparecem aqui para reabrir ou revogar o acesso."
                    />
                  )}
                </div>
              </Card>
            </>
          ) : null}

          {activeSection === 'profile' ? (
            <Card>
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                  <UserRound className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-medium text-[var(--color-ink)]">Perfil do usuário</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Informações básicas do workspace e do responsável principal.</p>
                </div>
              </div>

              <div className="mt-6 rounded-[24px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5">
                <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-4">
                    {avatarPreviewUrl ? (
                      <img src={avatarPreviewUrl} alt={profileDraft.name} className="h-24 w-24 rounded-full object-cover shadow-sm" />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-surface-soft)] text-2xl font-semibold text-[var(--color-ink)] shadow-sm">
                        {getInitials(profileDraft.name || currentUser?.name || 'User')}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-[var(--color-ink)]">Foto do perfil</p>
                      <p className="mt-1 max-w-md text-sm leading-6 text-[var(--color-text-muted)]">
                        Essa imagem aparece no card do dashboard e nas listas de equipe do workspace.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarFileChange}
                    />
                    <button
                      type="button"
                      onClick={() => avatarInputRef.current?.click()}
                      disabled={isUpdatingAvatar}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)] disabled:cursor-wait disabled:opacity-60"
                    >
                      <ImagePlus className="h-4 w-4" />
                      {isUpdatingAvatar ? 'Atualizando...' : 'Trocar foto'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRemoveAvatar()}
                      disabled={!avatarPreviewUrl || isUpdatingAvatar}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--color-danger-border)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--color-danger-ink)] transition hover:bg-[var(--color-danger-soft)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remover
                    </button>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Nome</span>
                  <input
                    value={profileDraft.name}
                    onChange={(event) => setProfileDraft((current) => ({ ...current, name: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Email</span>
                  <input
                    value={profileDraft.email}
                    onChange={(event) => setProfileDraft((current) => ({ ...current, email: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Cargo</span>
                  <input
                    value={profileDraft.role}
                    onChange={(event) => setProfileDraft((current) => ({ ...current, role: event.target.value }))}
                    className="w-full rounded-2xl border border-[var(--color-border)] bg-white/80 px-4 py-3 outline-none transition focus:border-[var(--color-ink)]"
                  />
                </label>
              </div>

              {renderSectionSaveAction()}
            </Card>
          ) : null}
          {activeSection === 'preferences' ? (
            <Card>
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-[var(--color-surface)] p-3 text-[var(--color-text-muted)]">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-medium text-[var(--color-ink)]">Preferências operacionais</h2>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">Ajustes que afetam calendário e rotina do time.</p>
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
                  <span>Digest diário</span>
                  <DatePicker
                    timeOnly
                    value={draft.notificationDigest}
                    onChange={(date) => {
                      if (date) {
                        const hours = String(date.getHours()).padStart(2, "0");
                        const minutes = String(date.getMinutes()).padStart(2, "0");
                        setDraft((current) => ({ ...current, notificationDigest: `${hours}:${minutes}` }));
                      } else {
                        setDraft((current) => ({ ...current, notificationDigest: "" }));
                      }
                    }}
                  />
                </label>
                <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
                  <span>Início da semana</span>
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

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      notificationPreferences: {
                        ...current.notificationPreferences,
                        digestEnabled: !current.notificationPreferences.digestEnabled,
                      },
                    }))
                  }
                  className="flex items-start justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)]"
                >
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Resumo diário</p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Gera um resumo do workspace no horário definido acima.</p>
                  </div>
                  <Badge tone={draft.notificationPreferences.digestEnabled ? 'green' : 'slate'}>
                    {draft.notificationPreferences.digestEnabled ? 'Ativo' : 'Pausado'}
                  </Badge>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      notificationPreferences: {
                        ...current.notificationPreferences,
                        deadlineAlertsEnabled: !current.notificationPreferences.deadlineAlertsEnabled,
                      },
                    }))
                  }
                  className="flex items-start justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)]"
                >
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Alertas de prazo</p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Mostra atrasos e entregas entrando em janela crítica.</p>
                  </div>
                  <Badge tone={draft.notificationPreferences.deadlineAlertsEnabled ? 'amber' : 'slate'}>
                    {draft.notificationPreferences.deadlineAlertsEnabled ? 'Ativo' : 'Pausado'}
                  </Badge>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      notificationPreferences: {
                        ...current.notificationPreferences,
                        activityAlertsEnabled: !current.notificationPreferences.activityAlertsEnabled,
                      },
                    }))
                  }
                  className="flex items-start justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)]"
                >
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Atividade recente</p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Destaca movimentações do time e alterações em cards.</p>
                  </div>
                  <Badge tone={draft.notificationPreferences.activityAlertsEnabled ? 'blue' : 'slate'}>
                    {draft.notificationPreferences.activityAlertsEnabled ? 'Ativo' : 'Pausado'}
                  </Badge>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      notificationPreferences: {
                        ...current.notificationPreferences,
                        invitationAlertsEnabled: !current.notificationPreferences.invitationAlertsEnabled,
                      },
                    }))
                  }
                  className="flex items-start justify-between rounded-[24px] border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4 text-left transition hover:border-[var(--color-ink)]"
                >
                  <div>
                    <p className="font-semibold text-[var(--color-ink)]">Convites e acessos</p>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">Avisa quando houver convite pendente para você.</p>
                  </div>
                  <Badge tone={draft.notificationPreferences.invitationAlertsEnabled ? 'green' : 'slate'}>
                    {draft.notificationPreferences.invitationAlertsEnabled ? 'Ativo' : 'Pausado'}
                  </Badge>
                </button>
              </div>

              <div className="mt-6 rounded-[28px] border border-[var(--color-border)] bg-white/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-[var(--color-ink)]">Notificações do navegador</h3>
                    <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                      Status atual: {browserNotificationPermission === 'unsupported' ? 'indisponível' : browserNotificationPermission}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void setBrowserNotificationsEnabled(!browserNotificationsEnabled)}
                    className="rounded-full bg-[var(--color-ink)] px-4 py-2 text-sm font-medium text-white transition hover:bg-black"
                  >
                    {browserNotificationsEnabled ? 'Desativar' : 'Ativar'}
                  </button>
                </div>
              </div>

              {renderSectionSaveAction()}
            </Card>
          ) : null}

          {activeSection === 'catalog' ? (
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
          ) : null}
        </div>
      </div>

      <Modal
        open={isDeleteWorkspaceModalOpen}
        title={`Excluir ${currentWorkspace?.name ?? 'workspace'}`}
        description="Essa acao e permanente e so pode ser concluida pelo criador do workspace."
        onClose={closeDeleteWorkspaceModal}
        size="md"
      >
        <div className="space-y-6">
          <div className="rounded-[28px] border border-[var(--color-danger-border)] bg-[linear-gradient(135deg,rgba(255,245,242,1),rgba(255,255,255,1))] p-6 shadow-[0_18px_44px_rgba(179,80,53,0.08)]">
            <div className="flex items-start gap-4">
              <div className="rounded-full bg-white p-3 text-[var(--color-danger-ink)] shadow-sm">
                <Trash2 className="h-5 w-5" />
              </div>
              <div className="space-y-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-danger-ink)]">Confirmacao forte</p>
                  <h3 className="mt-2 text-xl font-semibold text-[var(--color-ink)]">Revise antes de excluir</h3>
                </div>
                <p className="text-sm leading-6 text-[var(--color-text-muted)]">
                  Todos os dados ligados a este workspace serao removidos em cascata, incluindo membros, convites, clientes, campanhas, conteudos, projetos, tarefas, recursos e configuracoes.
                </p>
                <div className="rounded-[22px] border border-white/70 bg-white/80 p-4 text-sm leading-6 text-[var(--color-text-muted)]">
                  Workspace alvo: <span className="font-semibold text-[var(--color-ink)]">{currentWorkspace?.name ?? 'Workspace'}</span>
                  <br />
                  Criador autorizado: <span className="font-semibold text-[var(--color-ink)]">{currentWorkspaceCreatorLabel}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4">
            <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
              <span>Digite o nome exato do workspace</span>
              <input
                value={deleteWorkspaceNameConfirmation}
                onChange={(event) => setDeleteWorkspaceNameConfirmation(event.target.value)}
                placeholder={currentWorkspace?.name ?? 'Nome do workspace'}
                autoComplete="off"
                className="w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-danger-ink)]"
              />
            </label>

            <label className="space-y-2 text-sm font-medium text-[var(--color-ink)]">
              <span>Para confirmar, digite {deleteConfirmationKeyword}</span>
              <input
                value={deleteWorkspaceActionConfirmation}
                onChange={(event) => setDeleteWorkspaceActionConfirmation(event.target.value)}
                placeholder={deleteConfirmationKeyword}
                autoComplete="off"
                className="w-full rounded-2xl border border-[var(--color-border)] bg-white px-4 py-3 outline-none transition focus:border-[var(--color-danger-ink)]"
              />
            </label>
          </div>

          <div className="rounded-[22px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-4 text-sm leading-6 text-[var(--color-text-muted)]">
            Mesmo com papel de admin ou manager, a exclusao nao sera aceita se a pessoa autenticada nao for quem criou o workspace.
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeDeleteWorkspaceModal}
              disabled={isDeletingWorkspace}
              className="rounded-full border border-[var(--color-border)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void handleDeleteWorkspace()}
              disabled={!canDeleteCurrentWorkspace || !isDeleteConfirmationReady || isDeletingWorkspace}
              className="rounded-full bg-[var(--color-danger-ink)] px-5 py-3 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeletingWorkspace ? 'Excluindo...' : 'Excluir workspace permanentemente'}
            </button>
          </div>
        </div>
      </Modal>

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

