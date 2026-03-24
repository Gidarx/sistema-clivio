import { expect, test } from '@playwright/test';
import { dismissWelcomeModalIfPresent, seedMockWorkspace } from './helpers';

test('abre o modal de workspace pelo header', async ({ page }) => {
  await seedMockWorkspace(page);
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Bem-vindo/i })).toBeVisible();
  await dismissWelcomeModalIfPresent(page);

  await page.getByRole('button', { name: 'Abrir workspaces' }).click();
  await expect(page.getByRole('heading', { name: 'Workspaces' })).toBeVisible();
  await expect(page.getByText('Workspace atual')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Configurações' })).toBeVisible();
});
