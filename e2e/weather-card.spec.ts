import { expect, test } from '@playwright/test';
import { dismissWelcomeModalIfPresent, seedMockWorkspace } from './helpers';

test('carrega o card de clima no header', async ({ page }) => {
  page.on('console', (message) => {
    console.log(`console:${message.type()}:${message.text()}`);
  });

  page.on('pageerror', (error) => {
    console.log(`pageerror:${error.message}`);
  });

  page.on('requestfailed', (request) => {
    console.log(`requestfailed:${request.url()}:${request.failure()?.errorText ?? 'unknown'}`);
  });

  await seedMockWorkspace(page);
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Bem-vindo/i })).toBeVisible();
  await dismissWelcomeModalIfPresent(page);

  const weatherButton = page.locator('header').getByRole('button').first();
  await expect(weatherButton).toBeVisible();

  await expect
    .poll(async () => {
      const title = await weatherButton.getAttribute('title');
      return title !== null && !title.includes('Tentar atualizar');
    })
    .toBe(true);
});
