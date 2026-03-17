import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlarmClockCheck,
  BellRing,
  CheckCheck,
  Clock3,
  Eye,
  EyeOff,
  Inbox,
  Settings2,
  Users,
} from 'lucide-react';
import { NotificationItem } from '../../types';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { Modal } from '../ui/Modal';
import { formatDateTime } from '../../utils/format';

type NotificationsCenterProps = {
  open: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  unreadCount: number;
  browserNotificationsEnabled: boolean;
  browserNotificationPermission: NotificationPermission | 'unsupported';
  onNotificationClick: (item: NotificationItem) => void;
  onMarkRead: (notificationKey: string) => void;
  onMarkAllRead: () => void;
  onToggleBrowserNotifications: (enabled: boolean) => void;
};

const sourceMeta: Record<
  NotificationItem['source'],
  { label: string; icon: React.ComponentType<{ className?: string }>; tone: 'blue' | 'green' | 'amber' | 'slate' }
> = {
  digest: { label: 'Resumo', icon: Inbox, tone: 'blue' },
  invitation: { label: 'Convite', icon: Users, tone: 'green' },
  deadline: { label: 'Prazo', icon: AlarmClockCheck, tone: 'amber' },
  activity: { label: 'Atividade', icon: Activity, tone: 'slate' },
};

export function NotificationsCenter({
  open,
  onClose,
  notifications,
  unreadCount,
  browserNotificationsEnabled,
  browserNotificationPermission,
  onNotificationClick,
  onMarkRead,
  onMarkAllRead,
  onToggleBrowserNotifications,
}: NotificationsCenterProps) {
  const [showUnreadOnly, setShowUnreadOnly] = useState(true);

  useEffect(() => {
    if (!open) return;
    setShowUnreadOnly(unreadCount > 0);
  }, [open, unreadCount]);

  const filteredNotifications = useMemo(
    () => (showUnreadOnly ? notifications.filter((item) => !item.readAt) : notifications),
    [notifications, showUnreadOnly],
  );

  const browserStatusLabel =
    browserNotificationPermission === 'unsupported'
      ? 'Indisponível'
      : browserNotificationPermission === 'granted'
        ? browserNotificationsEnabled
          ? 'Ativo'
          : 'Pronto para ativar'
        : 'Permissão pendente';

  return (
    <Modal
      open={open}
      title="Notificações"
      description="Acompanhe convites, prazos e movimentações recentes do workspace."
      onClose={onClose}
      size="lg"
    >
      <div className="space-y-5">
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-[var(--color-surface-soft)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Não lidas</p>
                <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{unreadCount}</p>
              </div>
              <BellRing className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
          </Card>
          <Card className="bg-[var(--color-surface-soft)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Canal do navegador</p>
                <p className="mt-2 text-lg font-medium text-[var(--color-ink)]">{browserStatusLabel}</p>
              </div>
              <Settings2 className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
          </Card>
          <Card className="bg-[var(--color-surface-soft)]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">Feed total</p>
                <p className="mt-2 text-3xl font-light text-[var(--color-ink)]">{notifications.length}</p>
              </div>
              <Clock3 className="h-5 w-5 text-[var(--color-text-muted)]" />
            </div>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowUnreadOnly((current) => !current)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:border-[var(--color-ink)]"
            >
              {showUnreadOnly ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              {showUnreadOnly ? 'Mostrando não lidas' : 'Mostrando todas'}
            </button>
            <button
              type="button"
              onClick={() => onToggleBrowserNotifications(!browserNotificationsEnabled)}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:border-[var(--color-ink)]"
            >
              <BellRing className="h-4 w-4" />
              {browserNotificationsEnabled ? 'Desativar navegador' : 'Ativar navegador'}
            </button>
          </div>

          <button
            type="button"
            onClick={onMarkAllRead}
            disabled={!unreadCount}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-4 py-2 text-sm font-medium text-white transition hover:bg-black disabled:cursor-not-allowed disabled:opacity-45"
          >
            <CheckCheck className="h-4 w-4" />
            Marcar tudo como lido
          </button>
        </div>

        <div className="space-y-3">
          {filteredNotifications.map((item) => {
            const meta = sourceMeta[item.source];
            const Icon = meta.icon;

            return (
              <div
                key={item.key}
                className={`rounded-[24px] border p-4 transition ${item.readAt ? 'border-[var(--color-border)] bg-[var(--color-surface-soft)]' : 'border-[var(--color-ink)] bg-white shadow-[0_14px_30px_rgba(15,23,42,0.08)]'}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <button type="button" onClick={() => onNotificationClick(item)} className="flex flex-1 items-start gap-3 text-left">
                    <div className="rounded-full bg-[var(--color-surface)] p-2 text-[var(--color-text-muted)]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-[var(--color-ink)]">{item.title}</p>
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        {!item.readAt ? <Badge tone="blue">Nova</Badge> : null}
                      </div>
                      <p className="mt-2 text-sm leading-6 text-[var(--color-text-muted)]">{item.description}</p>
                      <p className="mt-3 text-xs uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                        {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                  </button>

                  {!item.readAt ? (
                    <button
                      type="button"
                      onClick={() => onMarkRead(item.key)}
                      className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-text-muted)] transition hover:border-[var(--color-ink)] hover:text-[var(--color-ink)]"
                    >
                      Ler
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}

          {!filteredNotifications.length ? (
            <Card className="bg-[var(--color-surface-soft)]">
              <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                <Inbox className="h-8 w-8 text-[var(--color-text-muted)]" />
                <div>
                  <p className="font-semibold text-[var(--color-ink)]">Sem notificações nesta visão</p>
                  <p className="mt-1 text-sm text-[var(--color-text-muted)]">
                    {showUnreadOnly ? 'Tudo em dia por enquanto.' : 'Novos alertas vão aparecer aqui automaticamente.'}
                  </p>
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </Modal>
  );
}
