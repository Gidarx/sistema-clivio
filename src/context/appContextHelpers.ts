import { Activity, NotificationRead, WorkspaceAccessSummary, WorkspaceState } from '../types';
import { DEFAULT_WORKSPACE_ID } from '../data/workspaceRepository';
import { createId } from '../utils/format';
import {
  ACTIVE_WORKSPACE_STORAGE_KEY,
  BROWSER_NOTIFICATIONS_STORAGE_KEY,
  DELIVERED_NOTIFICATIONS_STORAGE_KEY,
} from '../utils/operationalStorage';
import { ActivityInput } from '../domain/workspaceMutations';

export const DEV_BOOT_REUSE_WINDOW_MS = 2000;
export const TRANSIENT_REMOTE_BOOT_COOLDOWN_MS = 15000;
export const TRANSIENT_SUPABASE_TOAST_WINDOW_MS = 15000;

export type WorkspaceBootResult = {
  state: WorkspaceState;
  source: 'local' | 'remote';
};

export type SharedBootRun = {
  promise: Promise<WorkspaceBootResult>;
  startedAt: number;
};

export type SharedBootCooldown = {
  until: number;
  lastErrorMessage: string;
};

export const sharedWorkspaceBootRuns = new Map<string, SharedBootRun>();
export const sharedWorkspaceBootCooldowns = new Map<string, SharedBootCooldown>();
export const sharedTransientSupabaseToasts = new Map<string, number>();

export function getSharedWorkspaceBootRun(bootKey: string) {
  const entry = sharedWorkspaceBootRuns.get(bootKey);
  if (!entry) {
    return null;
  }

  if (Date.now() - entry.startedAt > DEV_BOOT_REUSE_WINDOW_MS) {
    sharedWorkspaceBootRuns.delete(bootKey);
    return null;
  }

  return entry;
}

export function setSharedWorkspaceBootRun(bootKey: string, promise: Promise<WorkspaceBootResult>) {
  const entry = {
    promise,
    startedAt: Date.now(),
  };

  sharedWorkspaceBootRuns.set(bootKey, entry);
  globalThis.setTimeout(() => {
    const currentEntry = sharedWorkspaceBootRuns.get(bootKey);
    if (currentEntry?.promise === promise) {
      sharedWorkspaceBootRuns.delete(bootKey);
    }
  }, DEV_BOOT_REUSE_WINDOW_MS);

  return entry;
}

export function getSharedWorkspaceBootCooldown(userId: string) {
  const entry = sharedWorkspaceBootCooldowns.get(userId);
  if (!entry) {
    return null;
  }

  if (entry.until <= Date.now()) {
    sharedWorkspaceBootCooldowns.delete(userId);
    return null;
  }

  return entry;
}

export function setSharedWorkspaceBootCooldown(userId: string, lastErrorMessage: string) {
  sharedWorkspaceBootCooldowns.set(userId, {
    until: Date.now() + TRANSIENT_REMOTE_BOOT_COOLDOWN_MS,
    lastErrorMessage,
  });
}

export function clearSharedWorkspaceBootCooldown(userId: string | null) {
  if (!userId) {
    return;
  }

  sharedWorkspaceBootCooldowns.delete(userId);
}

export function shouldNotifySharedTransientSupabaseIssue(title: string) {
  const now = Date.now();
  const lastNotificationAt = sharedTransientSupabaseToasts.get(title);
  if (lastNotificationAt && now - lastNotificationAt < TRANSIENT_SUPABASE_TOAST_WINDOW_MS) {
    return false;
  }

  sharedTransientSupabaseToasts.set(title, now);
  return true;
}

export function readPreferredWorkspaceId() {
  if (typeof window === 'undefined') return undefined;
  return window.localStorage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY) ?? undefined;
}

export function persistPreferredWorkspaceId(workspaceId: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(ACTIVE_WORKSPACE_STORAGE_KEY, workspaceId);
}

export function buildBrowserNotificationsPreferenceKey(workspaceId: string, userId: string) {
  return `${BROWSER_NOTIFICATIONS_STORAGE_KEY}:${workspaceId}:${userId}`;
}

export function buildDeliveredNotificationsKey(workspaceId: string, userId: string) {
  return `${DELIVERED_NOTIFICATIONS_STORAGE_KEY}:${workspaceId}:${userId}`;
}

export function readBrowserNotificationsPreference(workspaceId: string, userId: string) {
  if (typeof window === 'undefined') return false;
  return window.localStorage.getItem(buildBrowserNotificationsPreferenceKey(workspaceId, userId)) === 'true';
}

export function persistBrowserNotificationsPreference(workspaceId: string, userId: string, enabled: boolean) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(buildBrowserNotificationsPreferenceKey(workspaceId, userId), String(enabled));
}

export function readDeliveredNotifications(workspaceId: string, userId: string) {
  if (typeof window === 'undefined') return new Set<string>();

  try {
    const raw = window.localStorage.getItem(buildDeliveredNotificationsKey(workspaceId, userId));
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set<string>();
  }
}

export function persistDeliveredNotifications(workspaceId: string, userId: string, values: Set<string>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(buildDeliveredNotificationsKey(workspaceId, userId), JSON.stringify([...values]));
}

export function withActivity(state: WorkspaceState, actorId: string, payload?: ActivityInput): WorkspaceState {
  if (!payload) return state;
  return {
    ...state,
    activities: [
      {
        id: createId('activity'),
        workspaceId: state.workspace?.id ?? DEFAULT_WORKSPACE_ID,
        createdAt: new Date().toISOString(),
        userId: payload.userId ?? actorId,
        ...payload,
      },
      ...state.activities,
    ].slice(0, 160),
  };
}

export function buildLocalWorkspaceAccess(state: WorkspaceState, actorId: string): WorkspaceAccessSummary[] {
  if (!state.workspace) return [];

  const membership =
    state.memberships.find(
      (item) => item.workspaceId === state.workspace?.id && item.userId === actorId && !item.archivedAt,
    ) ??
    state.memberships.find((item) => item.workspaceId === state.workspace?.id && !item.archivedAt);

  if (!membership) return [];

  return [{ workspace: state.workspace, membership }];
}

export function summarizeWorkspaceStateForDebug(state: WorkspaceState) {
  return {
    workspaceId: state.workspace?.id ?? null,
    memberships: state.memberships.length,
    users: state.users.length,
    clients: state.clients.length,
    campaigns: state.campaigns.length,
    contents: state.contents.length,
    projects: state.projects.length,
    tasks: state.tasks.length,
    resources: state.resources.length,
    activities: state.activities.length,
    notificationReads: state.notificationReads.length,
  };
}

export function hasUsableWorkspaceSnapshot(state: WorkspaceState) {
  return (
    state.workspace?.id !== DEFAULT_WORKSPACE_ID ||
    state.clients.length > 0 ||
    state.campaigns.length > 0 ||
    state.contents.length > 0 ||
    state.projects.length > 0 ||
    state.tasks.length > 0 ||
    state.resources.length > 0 ||
    state.activities.length > 0
  );
}
