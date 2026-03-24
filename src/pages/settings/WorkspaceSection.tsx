import React, { useEffect, useState } from 'react';
import { Building2, ShieldCheck, Trash2 } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { useAppContext } from '../../context/AppContext';
import { WorkspaceMode, WorkspaceSettings } from '../../types';
import { buildWorkspaceSlug } from '../../data/workspaceRepository';
import {
  WORKSPACE_INVITATION_STATUS_LABELS,
  WORKSPACE_ROLE_LABELS,
  formatDateTime,
} from '../../utils/format';
import {
  getDefaultEnabledModules,
  WORKSPACE_MODE_DESCRIPTIONS,
  WORKSPACE_MODE_LABELS,
  WORKSPACE_MODULE_LABELS,
} from '../../utils/workspaceMode';
import { canManageWorkspaceSettings } from '../../utils/workspaceAccess';
import { getRoleTone, getInvitationTone, type PendingSensitiveAction } from './settingsShared';

type WorkspaceSectionProps = {
  draft: WorkspaceSettings;
  setDraft: React.Dispatch<React.SetStateAction<WorkspaceSettings>>;
  canEditWorkspaceSettings: boolean;
  hasPendingChanges: boolean;
  isSaving: boolean;
  onSave: () => Promise<void>;
  requestSensitiveAction: (action: PendingSensitiveAction) => Promise<void>;
  renderSectionSaveAction: () => React.ReactNode;
};

export function WorkspaceSection({
  draft,
  setDraft,
  canEditWorkspaceSettings,
  hasPendingChanges,
  isSaving,
  onSave,
  requestSensitiveAction,
  renderSectionSaveAction,
}: WorkspaceSectionProps) {
  const {
    state,
    currentUser,
    currentWorkspaceId,
    currentWorkspaceRole,
    availableWorkspaces,
    incomingInvitations,
    createWorkspace,
    updateWorkspace,
    deleteWorkspace,
    switchWorkspace,
    acceptWorkspaceInvitation,
    isWorkspaceSwitching,
    notify,
  } = useAppContext();
  const authEnabled = Boolean(currentUser);

  const [workspaceName, setWorkspaceName] = useState('');
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('social_media');
  const [workspaceIdentityName, setWorkspaceIdentityName] = useState('');
  const [isCreatingWorkspace, setIsCreatingWorkspace] = useState(false);
  const [isDeleteWorkspaceModalOpen, setIsDeleteWorkspaceModalOpen] = useState(false);
  const [deleteWorkspaceNameConfirmation, setDeleteWorkspaceNameConfirmation] = useState('');
  const [deleteWorkspaceActionConfirmation, setDeleteWorkspaceActionConfirmation] = useState('');
  const [isDeletingWorkspace, setIsDeletingWorkspace] = useState(false);

  const currentWorkspace = availableWorkspaces.find((item) => item.workspace.id === currentWorkspaceId)?.workspace ?? state.workspace;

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
    setWorkspaceIdentityName(currentWorkspace?.name ?? '');
  }, [currentWorkspace?.id, currentWorkspace?.name]);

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

  const normalizedWorkspaceIdentityName = workspaceIdentityName.trim();
  const workspaceSlugPreview = normalizedWorkspaceIdentityName
    ? buildWorkspaceSlug(normalizedWorkspaceIdentityName)
    : currentWorkspace?.slug ?? 'workspace';

  const enabledModuleLabels = draft.enabledModules.map((moduleId) => WORKSPACE_MODULE_LABELS[moduleId]);

  const applyWorkspaceModeToDraft = (nextMode: WorkspaceMode) => {
    setDraft((current: WorkspaceSettings) => ({
      ...current,
      workspaceMode: nextMode,
      enabledModules: getDefaultEnabledModules(nextMode),
    }));
  };

  const handleCreateWorkspace = async () => {
    if (!workspaceName.trim()) return;
    setIsCreatingWorkspace(true);
    try {
      const nextId = await createWorkspace({ name: workspaceName.trim(), mode: workspaceMode });
      if (nextId) {
        setWorkspaceName('');
        setWorkspaceMode(state.settings.workspaceMode);
      }
    } finally {
      setIsCreatingWorkspace(false);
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

  return (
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
    </>
  );
}
