import React, { useState } from 'react';
import { ArrowRightLeft, Building2, LoaderCircle, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { WORKSPACE_ROLE_LABELS } from '../../utils/format';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';

function getRoleTone(role: keyof typeof WORKSPACE_ROLE_LABELS) {
  if (role === 'admin') return 'green' as const;
  if (role === 'manager') return 'amber' as const;
  if (role === 'viewer') return 'slate' as const;
  return 'blue' as const;
}

export function WorkspaceSwitcher() {
  const {
    availableWorkspaces,
    incomingInvitations,
    currentWorkspaceId,
    currentWorkspaceRole,
    isWorkspaceSwitching,
    switchWorkspace,
  } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);

  const currentWorkspace = availableWorkspaces.find((item) => item.workspace.id === currentWorkspaceId);

  if (!currentWorkspace) {
    return null;
  }

  const handleSwitchWorkspace = async (workspaceId: string) => {
    await switchWorkspace(workspaceId);
    setIsOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`relative flex h-[46px] w-[46px] items-center justify-center rounded-full border border-[var(--header-shell-border)] bg-[var(--header-control-bg)] text-[var(--color-ink)] shadow-sm backdrop-blur-sm transition-all hover:bg-[var(--header-control-hover-bg)] ${isWorkspaceSwitching ? 'cursor-wait' : 'cursor-pointer'}`}
        aria-label="Abrir workspaces"
        title={currentWorkspace.workspace.name}
      >
        {incomingInvitations.length ? (
          <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-accent)] px-1 text-[10px] font-bold text-black">
            {incomingInvitations.length}
          </span>
        ) : null}
        {isWorkspaceSwitching ? (
          <LoaderCircle className="h-5 w-5 animate-spin text-[var(--color-text-muted)]" />
        ) : (
          <Building2 className="h-5 w-5" />
        )}
      </button>

      <Modal
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Workspaces"
        description="Troque de ambiente, confira seu papel atual e abra a central completa de workspaces nas configurações."
        size="md"
      >
        <div className="space-y-6">
          <section className="rounded-[26px] border border-[var(--color-border-soft)] bg-[var(--color-surface)] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Workspace atual</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <h3 className="text-xl font-semibold text-[var(--color-ink)]">{currentWorkspace.workspace.name}</h3>
                  <Badge tone={getRoleTone(currentWorkspace.membership.role)}>
                    {WORKSPACE_ROLE_LABELS[currentWorkspace.membership.role]}
                  </Badge>
                </div>
                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                  Slug: {currentWorkspace.workspace.slug}
                </p>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  Papel ativo: {WORKSPACE_ROLE_LABELS[currentWorkspaceRole ?? currentWorkspace.membership.role]}
                </p>
              </div>

              <Link
                to="/app/configuracoes"
                onClick={() => setIsOpen(false)}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-soft)]"
              >
                <Settings className="h-4 w-4" />
                Configurações
              </Link>
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[var(--color-ink)]">Trocar workspace</h3>
                <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                  {availableWorkspaces.length > 1
                    ? 'Escolha abaixo o ambiente que você quer abrir.'
                    : 'Você tem acesso a um único workspace neste momento.'}
                </p>
              </div>
              <div className="rounded-full bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text-muted)]">
                {availableWorkspaces.length} workspace{availableWorkspaces.length === 1 ? '' : 's'}
              </div>
            </div>

            {availableWorkspaces.map((item) => {
              const isActive = item.workspace.id === currentWorkspaceId;

              return (
                <div
                  key={item.workspace.id}
                  className={`rounded-[22px] border p-4 transition ${
                    isActive
                      ? 'border-[var(--color-ink)] bg-[var(--color-surface-soft)] shadow-sm'
                      : 'border-[var(--color-border-soft)] bg-white'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold text-[var(--color-ink)]">{item.workspace.name}</p>
                        <Badge tone={getRoleTone(item.membership.role)}>
                          {WORKSPACE_ROLE_LABELS[item.membership.role]}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm text-[var(--color-text-muted)]">Slug: {item.workspace.slug}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => void handleSwitchWorkspace(item.workspace.id)}
                      disabled={isActive || isWorkspaceSwitching}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                        isActive
                          ? 'bg-[var(--color-ink)] text-white'
                          : 'border border-[var(--color-border)] bg-white text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]'
                      } disabled:cursor-not-allowed disabled:opacity-70`}
                    >
                      <ArrowRightLeft className="h-4 w-4" />
                      {isActive ? 'Ativo agora' : 'Abrir'}
                    </button>
                  </div>
                </div>
              );
            })}
          </section>

          {incomingInvitations.length ? (
            <section className="rounded-[22px] border border-[var(--color-accent-border)] bg-[var(--color-accent-soft)] p-4">
              <p className="text-sm font-semibold text-[var(--color-ink)]">
                Você tem {incomingInvitations.length} convite{incomingInvitations.length === 1 ? '' : 's'} pendente{incomingInvitations.length === 1 ? '' : 's'}.
              </p>
              <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                Abra Configurações para aceitar ou revisar acessos recebidos.
              </p>
            </section>
          ) : null}
        </div>
      </Modal>
    </>
  );
}
