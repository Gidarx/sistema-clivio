import { describe, expect, it } from 'vitest';
import {
  canChangeWorkspaceRole,
  canInviteWorkspaceRole,
  canManageWorkspaceSettings,
  canMutateWorkspaceData,
  canRemoveWorkspaceMember,
  canViewWorkspaceInvites,
} from './workspaceAccess';

describe('workspaceAccess', () => {
  it('permite admin convidar qualquer papel', () => {
    expect(canInviteWorkspaceRole('admin', 'admin')).toBe(true);
    expect(canInviteWorkspaceRole('admin', 'viewer')).toBe(true);
  });

  it('restringe manager a papeis operacionais de menor privilegio', () => {
    expect(canInviteWorkspaceRole('manager', 'editor')).toBe(true);
    expect(canInviteWorkspaceRole('manager', 'viewer')).toBe(true);
    expect(canInviteWorkspaceRole('manager', 'manager')).toBe(false);
    expect(canInviteWorkspaceRole('manager', 'admin')).toBe(false);
  });

  it('restringe alteracao e remocao de membros conforme o papel do ator', () => {
    expect(canChangeWorkspaceRole('manager', 'editor', 'viewer')).toBe(true);
    expect(canChangeWorkspaceRole('manager', 'manager', 'viewer')).toBe(false);
    expect(canRemoveWorkspaceMember('manager', 'contributor')).toBe(true);
    expect(canRemoveWorkspaceMember('manager', 'admin')).toBe(false);
  });

  it('libera a visualizacao da fila de convites apenas para manager ou admin', () => {
    expect(canViewWorkspaceInvites('admin')).toBe(true);
    expect(canViewWorkspaceInvites('manager')).toBe(true);
    expect(canViewWorkspaceInvites('editor')).toBe(false);
    expect(canViewWorkspaceInvites(null)).toBe(false);
  });

  it('diferencia acesso de escrita operacional e de configuracoes', () => {
    expect(canMutateWorkspaceData('admin')).toBe(true);
    expect(canMutateWorkspaceData('contributor')).toBe(true);
    expect(canMutateWorkspaceData('viewer')).toBe(false);
    expect(canManageWorkspaceSettings('manager')).toBe(true);
    expect(canManageWorkspaceSettings('editor')).toBe(false);
  });
});
