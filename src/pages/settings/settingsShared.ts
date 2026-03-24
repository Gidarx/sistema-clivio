import { WorkspaceRole } from '../../types';

export type SettingsSection = 'workspace' | 'profile' | 'preferences' | 'catalog' | 'team';

export type ProfileDraft = {
  name: string;
  email: string;
  role: string;
};

export type PendingSensitiveAction = {
  title: string;
  description: string;
  confirmLabel: string;
  run: () => Promise<void>;
};

export const MAX_PROFILE_AVATAR_FILE_BYTES = 300_000;
export const MAX_PROFILE_AVATAR_DATA_URL_LENGTH = 200_000;

export function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export function readFileAsDataUrl(file: File) {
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

export function getRoleTone(role: WorkspaceRole) {
  if (role === 'admin') return 'blue' as const;
  if (role === 'manager') return 'green' as const;
  return 'slate' as const;
}

export function getInvitationTone(status: 'pending' | 'accepted' | 'revoked' | 'expired') {
  if (status === 'accepted') return 'green' as const;
  if (status === 'pending') return 'blue' as const;
  if (status === 'expired') return 'amber' as const;
  return 'slate' as const;
}

export function buildProfileDraft(
  currentUser?: {
    name?: string;
    email?: string;
    role?: string;
  } | null,
  settings?: { profileName?: string; profileEmail?: string; role?: string },
): ProfileDraft {
  return {
    name: currentUser?.name ?? settings?.profileName ?? '',
    email: currentUser?.email ?? settings?.profileEmail ?? '',
    role: currentUser?.role ?? settings?.role ?? '',
  };
}
