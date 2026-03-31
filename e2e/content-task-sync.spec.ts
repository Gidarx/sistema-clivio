import { expect, test } from '@playwright/test';
import { dismissWelcomeModalIfPresent, seedMockWorkspace } from './helpers';

test('criar conteudo gera task vinculada automaticamente', async ({ page }) => {
  await seedMockWorkspace(page);
  await page.goto('/');
  await dismissWelcomeModalIfPresent(page);

  await page.getByRole('link', { name: /Conte/ }).first().click();
  await expect(page).toHaveURL(/\/app\/conteudos/);
  await expect(page.getByTestId('content-create-trigger')).toBeVisible();

  await page.getByTestId('content-create-trigger').click();
  await expect(page.getByPlaceholder('Ex: Post Carrossel Dicas')).toBeVisible();

  await page.getByPlaceholder('Ex: Post Carrossel Dicas').fill('Campanha de verao 2026');

  const clientSelect = page.locator('select').first();
  await clientSelect.selectOption({ index: 1 });

  const deadlineInput = page.locator('input[type="text"][placeholder]').nth(1);
  if (await deadlineInput.isVisible()) {
    await deadlineInput.fill('2026-12-31');
  }

  await page.getByTestId('content-form-submit').click();

  await expect(page).toHaveURL(/\/app\/conteudos\/.+/, { timeout: 5000 });
  await expect(page.getByTestId('content-details-archive')).toBeVisible();

  await page.goto('/app/tarefas');
  await expect(page).toHaveURL(/\/app\/tarefas/);
  await expect(page.getByText('Produzir Campanha de verao 2026')).toBeVisible({ timeout: 5000 });
});

test('arquivar conteudo cancela a task vinculada', async ({ page }) => {
  await seedMockWorkspace(page);
  await page.goto('/');
  await dismissWelcomeModalIfPresent(page);

  await page.getByRole('link', { name: /Conte/ }).first().click();
  await expect(page).toHaveURL(/\/app\/conteudos/);
  await expect(page.getByTestId('content-create-trigger')).toBeVisible();

  await page.getByTestId('content-create-trigger').click();
  await expect(page.getByPlaceholder('Ex: Post Carrossel Dicas')).toBeVisible();

  await page.getByPlaceholder('Ex: Post Carrossel Dicas').fill('Conteudo para arquivar');

  const clientSelect = page.locator('select').first();
  await clientSelect.selectOption({ index: 1 });

  await page.getByTestId('content-form-submit').click();
  await expect(page).toHaveURL(/\/app\/conteudos\/.+/, { timeout: 5000 });
  await expect(page.getByTestId('content-details-archive')).toBeVisible();

  await page.getByTestId('content-details-archive').click();
  await expect(page.getByTestId('content-delete-confirm')).toBeVisible();
  await page.getByTestId('content-delete-confirm').click();

  await page.goto('/app/tarefas');
  await expect(page).toHaveURL(/\/app\/tarefas/);

  const canceledTask = page.getByText('Produzir Conteudo para arquivar');
  if (await canceledTask.count() > 0) {
    const taskCard = canceledTask.locator('..').locator('..');
    await expect(taskCard.getByText(/cancelad/i)).toBeVisible();
  }
});
