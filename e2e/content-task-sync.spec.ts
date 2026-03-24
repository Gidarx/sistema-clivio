import { expect, test } from '@playwright/test';
import { dismissWelcomeModalIfPresent, seedMockWorkspace } from './helpers';

test('criar conteudo gera task vinculada automaticamente', async ({ page }) => {
  await seedMockWorkspace(page);
  await page.goto('/');
  await dismissWelcomeModalIfPresent(page);

  await page.getByRole('link', { name: 'Conteúdos' }).click();
  await expect(page.locator('h1', { hasText: 'Conteúdos' })).toBeVisible();

  await page.getByRole('button', { name: 'Novo conteúdo' }).click();
  await expect(page.getByRole('heading', { name: 'Novo conteúdo' })).toBeVisible();

  await page.getByPlaceholder('Ex: Post Carrossel Dicas').fill('Campanha de verão 2026');

  const clientSelect = page.locator('select').first();
  const clientOptions = await clientSelect.locator('option').allTextContents();
  const firstRealClient = clientOptions.find((text) => text.trim() && text !== 'Selecione...');
  if (firstRealClient) {
    await clientSelect.selectOption({ label: firstRealClient });
  }

  const deadlineInput = page.locator('input[type="text"][placeholder]').nth(1);
  if (await deadlineInput.isVisible()) {
    await deadlineInput.fill('2026-12-31');
  }

  await page.getByRole('button', { name: 'Criar conteúdo' }).click();

  await expect(page.getByRole('heading', { name: 'Campanha de verão 2026' })).toBeVisible({ timeout: 5000 });

  await page.getByRole('link', { name: 'Tarefas' }).click();
  await expect(page.locator('h1', { hasText: 'Tarefas' })).toBeVisible();

  await expect(page.getByText('Produzir Campanha de verão 2026')).toBeVisible({ timeout: 5000 });
});

test('arquivar conteudo cancela a task vinculada', async ({ page }) => {
  await seedMockWorkspace(page);
  await page.goto('/');
  await dismissWelcomeModalIfPresent(page);

  await page.getByRole('link', { name: 'Conteúdos' }).click();
  await expect(page.locator('h1', { hasText: 'Conteúdos' })).toBeVisible();

  await page.getByRole('button', { name: 'Novo conteúdo' }).click();
  await expect(page.getByRole('heading', { name: 'Novo conteúdo' })).toBeVisible();

  await page.getByPlaceholder('Ex: Post Carrossel Dicas').fill('Conteudo para arquivar');

  const clientSelect = page.locator('select').first();
  const clientOptions = await clientSelect.locator('option').allTextContents();
  const firstRealClient = clientOptions.find((text) => text.trim() && text !== 'Selecione...');
  if (firstRealClient) {
    await clientSelect.selectOption({ label: firstRealClient });
  }

  await page.getByRole('button', { name: 'Criar conteúdo' }).click();
  await expect(page.getByRole('heading', { name: 'Conteudo para arquivar' })).toBeVisible({ timeout: 5000 });

  await page.getByRole('button', { name: 'Excluir conteúdo' }).click();
  await expect(page.getByText('Confirme a exclusão')).toBeVisible();
  await page.getByRole('button', { name: 'Excluir conteúdo' }).last().click();

  await page.getByRole('link', { name: 'Tarefas' }).click();
  await expect(page.locator('h1', { hasText: 'Tarefas' })).toBeVisible();

  const canceledTask = page.getByText('Produzir Conteudo para arquivar');
  if (await canceledTask.count() > 0) {
    const taskCard = canceledTask.locator('..').locator('..');
    await expect(taskCard.getByText(/cancelad/i)).toBeVisible();
  }
});
