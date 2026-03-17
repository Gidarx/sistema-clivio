import { WorkspaceRole } from '../types';

const EDITORIAL_ROLES: WorkspaceRole[] = ['editor', 'contributor', 'viewer'];
const DATA_MUTATION_ROLES: WorkspaceRole[] = ['admin', 'manager', 'editor', 'contributor'];
const SETTINGS_ROLES: WorkspaceRole[] = ['admin', 'manager'];

export function canInviteWorkspaceRole(actorRole: WorkspaceRole | null, nextRole: WorkspaceRole) {
  if (actorRole === 'admin') return true;
  if (actorRole === 'manager') {
    return EDITORIAL_ROLES.includes(nextRole);
  }
  return false;
}

export function canChangeWorkspaceRole(
  actorRole: WorkspaceRole | null,
  targetRole: WorkspaceRole,
  nextRole: WorkspaceRole,
) {
  if (actorRole === 'admin') return true;
  if (actorRole === 'manager') {
    return EDITORIAL_ROLES.includes(targetRole) && EDITORIAL_ROLES.includes(nextRole);
  }
  return false;
}

export function canRemoveWorkspaceMember(actorRole: WorkspaceRole | null, targetRole: WorkspaceRole) {
  if (actorRole === 'admin') return true;
  if (actorRole === 'manager') {
    return EDITORIAL_ROLES.includes(targetRole);
  }
  return false;
}

export function canViewWorkspaceInvites(actorRole: WorkspaceRole | null) {
  return actorRole === 'admin' || actorRole === 'manager';
}

export function canMutateWorkspaceData(actorRole: WorkspaceRole | null) {
  return actorRole != null && DATA_MUTATION_ROLES.includes(actorRole);
}

export function canManageWorkspaceSettings(actorRole: WorkspaceRole | null) {
  return actorRole != null && SETTINGS_ROLES.includes(actorRole);
}
