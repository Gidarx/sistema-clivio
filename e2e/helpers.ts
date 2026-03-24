import { Page } from '@playwright/test';
import { DEFAULT_ACTOR_ID, DEFAULT_WORKSPACE_ID, WORKSPACE_STORAGE_KEY, normalizeWorkspaceState } from '../src/data/workspaceRepository';
import { mockWorkspace } from '../src/mockData';
import { ACTIVE_WORKSPACE_STORAGE_KEY, DASHBOARD_WELCOME_STORAGE_KEY } from '../src/utils/operationalStorage';

const SEEDED_WORKSPACE_STATE = normalizeWorkspaceState(mockWorkspace, DEFAULT_ACTOR_ID);

export async function dismissWelcomeModalIfPresent(page: Page) {
  const startTestingButton = page.getByRole('button', { name: 'Começar a testar' });

  if ((await startTestingButton.count()) > 0) {
    await startTestingButton.click();
  }
}

export async function seedMockWorkspace(page: Page) {
  await page.addInitScript(
    ({
      workspaceStorageKey,
      workspaceState,
      activeWorkspaceStorageKey,
      activeWorkspaceId,
      welcomeStorageKey,
    }) => {
      if (!window.localStorage.getItem(workspaceStorageKey)) {
        window.localStorage.setItem(workspaceStorageKey, JSON.stringify(workspaceState));
      }

      if (!window.localStorage.getItem(activeWorkspaceStorageKey)) {
        window.localStorage.setItem(activeWorkspaceStorageKey, activeWorkspaceId);
      }

      if (!window.localStorage.getItem(welcomeStorageKey)) {
        window.localStorage.setItem(welcomeStorageKey, 'true');
      }
    },
    {
      workspaceStorageKey: WORKSPACE_STORAGE_KEY,
      workspaceState: SEEDED_WORKSPACE_STATE,
      activeWorkspaceStorageKey: ACTIVE_WORKSPACE_STORAGE_KEY,
      activeWorkspaceId: DEFAULT_WORKSPACE_ID,
      welcomeStorageKey: `${DASHBOARD_WELCOME_STORAGE_KEY}:${DEFAULT_ACTOR_ID}`,
    },
  );
}
