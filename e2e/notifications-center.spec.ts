import { expect, test } from '@playwright/test';
import { dismissWelcomeModalIfPresent, seedMockWorkspace } from './helpers';

test('abre o centro de notificações pelo header', async ({ page }) => {
  await seedMockWorkspace(page);
  await page.goto('/');
  await dismissWelcomeModalIfPresent(page);

  await page.getByRole('button', { name: 'Notificações' }).click();

  await expect(page.getByRole('heading', { name: 'Notificações' })).toBeVisible();
  await expect(page.getByText('Marcar tudo como lido')).toBeVisible();
});
