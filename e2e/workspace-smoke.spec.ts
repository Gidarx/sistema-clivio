import { expect, test } from '@playwright/test';
import { dismissWelcomeModalIfPresent, seedMockWorkspace } from './helpers';

test('carrega o workspace e navega pelos modulos principais', async ({ page }) => {
  await seedMockWorkspace(page);
  await page.goto('/');

  await expect(page.getByRole('heading', { name: /Bem-vindo/i })).toBeVisible();
  await dismissWelcomeModalIfPresent(page);
  await expect(page.getByRole('link', { name: 'Clientes' })).toBeVisible();

  await page.getByRole('link', { name: 'Clientes' }).click();
  await expect(page.locator('h1', { hasText: 'Clientes' })).toBeVisible();

  await page.getByRole('button', { name: 'Abrir', exact: true }).first().click();
  await expect(page.getByRole('button', { name: 'Editar cliente' })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('link', { name: 'Conteúdos' }).click();
  await expect(page.locator('h1', { hasText: 'Conteúdos' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pipeline' })).toBeVisible();

  await page.getByRole('button', { name: 'Checklist de onboarding FitLab', exact: true }).click();
  await expect(page).toHaveURL(/\/app\/conteudos\/.+/);
  await expect(page.getByRole('heading', { name: 'Checklist de onboarding FitLab' })).toBeVisible();
});
