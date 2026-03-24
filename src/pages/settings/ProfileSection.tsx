import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, UserRound } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { useAppContext } from '../../context/AppContext';
import { useAuthContext } from '../../context/AuthContext';
import {
  MAX_PROFILE_AVATAR_FILE_BYTES,
  readFileAsDataUrl,
  buildProfileDraft,
  type ProfileDraft,
} from './settingsShared';
import { getInitials } from '../../utils/format';

type ProfileSectionProps = {
  renderSectionSaveAction: () => React.ReactNode;
};

export function ProfileSection({ renderSectionSaveAction }: ProfileSectionProps) {
  const { state, currentUser, notify } = useAppContext();
  const { updateProfile } = useAuthContext();

  const [profileDraft, setProfileDraft] = useState<ProfileDraft>(() => buildProfileDraft(currentUser, state.settings));
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | undefined>(currentUser?.avatarUrl);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setAvatarPreviewUrl(currentUser?.avatarUrl);
  }, [currentUser?.avatarUrl]);

  useEffect(() => {
    setProfileDraft(buildProfileDraft(currentUser, state.settings));
  }, [currentUser, state.settings]);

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

  return (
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
  );
}
