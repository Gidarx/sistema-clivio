import { expect, test } from '@playwright/test';

test('abre o modal de workspace pelo header', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear());
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Bem-vindo/i })).toBeVisible();

  await page.getByRole('button', { name: 'Abrir workspaces' }).click();
  await expect(page.getByRole('heading', { name: 'Workspaces' })).toBeVisible();
  await expect(page.getByText('Workspace atual')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Configurações' })).toBeVisible();
});
