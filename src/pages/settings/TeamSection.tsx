import React, { useMemo, useState } from 'react';
import { Users2, ShieldCheck } from 'lucide-react';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAppContext } from '../../context/AppContext';
import { WorkspaceInvitation, WorkspaceRole } from '../../types';
import {
  WORKSPACE_INVITATION_STATUS_LABELS,
  WORKSPACE_ROLE_LABELS,
  formatDateTime,
  getInitials,
} from '../../utils/format';
import {
  canChangeWorkspaceRole,
  canInviteWorkspaceRole,
  canRemoveWorkspaceMember,
  canViewWorkspaceInvites,
} from '../../utils/workspaceAccess';
import { getRoleTone, getInvitationTone } from './settingsShared';

type TeamSectionProps = {
  renderSectionSaveAction: () => React.ReactNode;
};

export function TeamSection({ renderSectionSaveAction }: TeamSectionProps) {
  const {
    state,
    currentUser,
    currentWorkspaceId,
    currentWorkspaceRole,
    workspaceInvitations,
    inviteWorkspaceMember,
    revokeWorkspaceInvitation,
    updateWorkspaceMemberRole,
    archiveWorkspaceMember,
  } = useAppContext();

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<WorkspaceRole>('editor');
  const [isSubmittingInvite, setIsSubmittingInvite] = useState(false);
  const [reopeningInvitationId, setReopeningInvitationId] = useState<string | null>(null);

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

  return (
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
  );
}
