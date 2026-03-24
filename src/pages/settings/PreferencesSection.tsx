import React from 'react';
import { Bell } from 'lucide-react';
import { DatePicker } from '../../components/forms/DatePicker';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { useAppContext } from '../../context/AppContext';
import { WorkspaceSettings } from '../../types';

type PreferencesSectionProps = {
  draft: WorkspaceSettings;
  setDraft: React.Dispatch<React.SetStateAction<WorkspaceSettings>>;
  renderSectionSaveAction: () => React.ReactNode;
};

export function PreferencesSection({ draft, setDraft, renderSectionSaveAction }: PreferencesSectionProps) {
  const {
    browserNotificationsEnabled,
    browserNotificationPermission,
    setBrowserNotificationsEnabled,
  } = useAppContext();

  return (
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
  );
}
