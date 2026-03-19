import { describe, expect, it } from 'vitest';
import {
  ACTIVE_WORKSPACE_STORAGE_KEY,
  BROWSER_NOTIFICATIONS_STORAGE_KEY,
  DASHBOARD_WELCOME_STORAGE_KEY,
  DELIVERED_NOTIFICATIONS_STORAGE_KEY,
  clearOperationalBrowserState,
  clearPersistedWorkspaceState,
} from './operationalStorage';
import { WORKSPACE_STORAGE_KEY } from '../data/workspaceRepository';

function createStorage(initialEntries: Record<string, string> = {}) {
  const values = new Map(Object.entries(initialEntries));

  return {
    get length() {
      return values.size;
    },
    key(index: number) {
      return [...values.keys()][index] ?? null;
    },
    removeItem(key: string) {
      values.delete(key);
    },
    getItem(key: string) {
      return values.get(key) ?? null;
    },
  };
}

describe('operationalStorage', () => {
  it('clears persisted workspace state without touching unrelated keys', () => {
    const storage = createStorage({
      [WORKSPACE_STORAGE_KEY]: 'workspace-state',
      [ACTIVE_WORKSPACE_STORAGE_KEY]: 'workspace-1',
      other: 'keep',
    });

    clearPersistedWorkspaceState(storage);

    expect(storage.getItem(WORKSPACE_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(ACTIVE_WORKSPACE_STORAGE_KEY)).toBeNull();
    expect(storage.getItem('other')).toBe('keep');
  });

  it('clears operational state prefixes without resetting the welcome dismissal', () => {
    const localStorageLike = createStorage({
      [`${BROWSER_NOTIFICATIONS_STORAGE_KEY}:workspace-1:user-1`]: 'true',
      [`${DELIVERED_NOTIFICATIONS_STORAGE_KEY}:workspace-1:user-1`]: '["a"]',
      [`${DASHBOARD_WELCOME_STORAGE_KEY}:user-1`]: 'true',
      safe: 'keep',
    });
    const sessionStorageLike = createStorage({
      safe: 'keep',
    });

    clearOperationalBrowserState(localStorageLike, sessionStorageLike);

    expect(localStorageLike.getItem(`${BROWSER_NOTIFICATIONS_STORAGE_KEY}:workspace-1:user-1`)).toBeNull();
    expect(localStorageLike.getItem(`${DELIVERED_NOTIFICATIONS_STORAGE_KEY}:workspace-1:user-1`)).toBeNull();
    expect(localStorageLike.getItem(`${DASHBOARD_WELCOME_STORAGE_KEY}:user-1`)).toBe('true');
    expect(localStorageLike.getItem('safe')).toBe('keep');
    expect(sessionStorageLike.getItem('safe')).toBe('keep');
  });
});
