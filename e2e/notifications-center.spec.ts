import { expect, test } from '@playwright/test';

test('abre o centro de notificações pelo header', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Notificações' }).click();

  await expect(page.getByRole('heading', { name: 'Notificações' })).toBeVisible();
  await expect(page.getByText('Marcar tudo como lido')).toBeVisible();
});
