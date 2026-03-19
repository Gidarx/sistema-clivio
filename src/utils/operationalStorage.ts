import { WORKSPACE_STORAGE_KEY } from '../data/workspaceRepository';

export const ACTIVE_WORKSPACE_STORAGE_KEY = 'clivio-active-workspace-id';
export const BROWSER_NOTIFICATIONS_STORAGE_KEY = 'clivio-browser-notifications';
export const DELIVERED_NOTIFICATIONS_STORAGE_KEY = 'clivio-delivered-notifications';
export const DASHBOARD_WELCOME_STORAGE_KEY = 'clivio-dashboard-welcome-dismissed';

type StorageLike = Pick<Storage, 'length' | 'key' | 'removeItem'>;

function removeKeysWithPrefix(storage: StorageLike | null | undefined, prefix: string) {
  if (!storage) return;

  const keysToRemove: string[] = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key?.startsWith(prefix)) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => storage.removeItem(key));
}

export function clearPersistedWorkspaceState(storage: StorageLike | null | undefined) {
  if (!storage) return;
  storage.removeItem(WORKSPACE_STORAGE_KEY);
  storage.removeItem(ACTIVE_WORKSPACE_STORAGE_KEY);
}

export function clearOperationalBrowserState(
  localStorageLike: StorageLike | null | undefined,
  _sessionStorageLike: StorageLike | null | undefined,
) {
  clearPersistedWorkspaceState(localStorageLike);
  removeKeysWithPrefix(localStorageLike, BROWSER_NOTIFICATIONS_STORAGE_KEY);
  removeKeysWithPrefix(localStorageLike, DELIVERED_NOTIFICATIONS_STORAGE_KEY);
}

export function clearPersistedWorkspaceStateFromWindow() {
  if (typeof window === 'undefined') return;
  clearPersistedWorkspaceState(window.localStorage);
}

export function clearOperationalBrowserStateFromWindow() {
  if (typeof window === 'undefined') return;
  clearOperationalBrowserState(window.localStorage, window.sessionStorage);
}
