import { expect, Page, test } from '@playwright/test';
import { seedMockWorkspace } from './helpers';

async function startFresh(page: Page, path = '/') {
  await seedMockWorkspace(page);
  await page.goto(path);
}

async function switchToFilmmaker(page: Page) {
  await startFresh(page, '/app/configuracoes');

  await expect(page.getByText('Modo do workspace atual')).toBeVisible();

  await page.getByLabel('Trocar perfil').selectOption('filmmaker');
  await expect(page.getByRole('button', { name: /Salvar altera/i })).toBeEnabled();
  await page.getByRole('button', { name: /Salvar altera/i }).click();

  await expect(page.locator('a[href="/app/projetos"]')).toBeVisible();
  await expect(page.locator('a[href="/app/producao"]')).toBeVisible();
  await expect(page.locator('a[href="/app/calendario"]')).toBeVisible();
}

async function createProject(page: Page, name: string) {
  await page.goto('/app/projetos');
  await page.getByRole('button', { name: 'Novo projeto' }).click();
  await page.getByLabel('Nome do projeto').fill(name);
  await page.getByLabel('Tipo de projeto').fill('documentario_short');
  await page.locator('form').getByRole('button', { name: 'Criar projeto' }).click();

  await expect(page).toHaveURL(/\/app\/projetos\/.+/);
  await expect(page.locator('h2').filter({ hasText: name }).last()).toBeVisible();
}

async function createStage(page: Page, projectName: string, stageName: string) {
  await page.goto('/app/producao');
  await page.getByRole('button', { name: 'Nova etapa' }).click();
  await page.getByLabel('Projeto').selectOption({ label: projectName });
  await page.getByLabel('Nome da etapa').fill(stageName);
  await page.getByLabel('Tipo da etapa').fill('captacao');
  await page.locator('form').getByRole('button', { name: 'Criar etapa' }).click();

  await expect(page.getByText(stageName).last()).toBeVisible();
}

async function createDeliverable(page: Page, projectName: string, deliverableName: string) {
  await page.goto('/app/producao');
  await page.getByRole('button', { name: /Novo entreg/i }).first().click();
  await page.getByLabel('Projeto').selectOption({ label: projectName });
  await page.getByLabel(/Nome do entreg/i).fill(deliverableName);
  await page.getByLabel('Formato').fill('vertical_master');
  await page.locator('form').getByRole('button', { name: /Criar entreg/i }).click();

  await expect(page.getByText(deliverableName).last()).toBeVisible();
}

test('troca o workspace para filmmaker e habilita o calendário de produção', async ({ page }) => {
  await switchToFilmmaker(page);

  await page.goto('/app/calendario');

  await expect(page.getByPlaceholder('Buscar por etapa, entrega, projeto ou cliente')).toBeVisible();
  await expect(page.getByText('Calendário de produção')).toBeVisible();
});

test('cria e edita projeto, etapa e entregável, refletindo no calendário filmmaker', async ({ page }) => {
  const projectName = 'Projeto Filmmaker E2E';
  const stageName = 'Captação externa E2E';
  const updatedStageName = 'Captação externa E2E revisada';
  const deliverableName = 'Master vertical E2E';
  const updatedDeliverableName = 'Master vertical E2E aprovado';

  await switchToFilmmaker(page);
  await createProject(page, projectName);
  await createStage(page, projectName, stageName);

  await page.getByRole('button', { name: 'Editar etapa' }).click();
  await page.getByLabel('Nome da etapa').fill(updatedStageName);
  await page.getByLabel('Status').selectOption('in_progress');
  await page.locator('form').getByRole('button', { name: 'Salvar etapa' }).click();
  await expect(page.getByText(updatedStageName).last()).toBeVisible();

  await createDeliverable(page, projectName, deliverableName);
  await page.getByRole('button', { name: new RegExp(deliverableName) }).first().click();
  await page.getByLabel(/Nome do entreg/i).fill(updatedDeliverableName);
  await page.getByLabel('Status').selectOption('approved');
  await page.locator('form').getByRole('button', { name: /Salvar entreg/i }).click();
  await expect(page.getByText(updatedDeliverableName).last()).toBeVisible();

  await page.goto('/app/calendario');
  await page.getByPlaceholder('Buscar por etapa, entrega, projeto ou cliente').fill(updatedStageName);
  await expect(page.getByRole('button', { name: new RegExp(updatedStageName) }).first()).toBeVisible();

  await page.getByPlaceholder('Buscar por etapa, entrega, projeto ou cliente').fill(updatedDeliverableName);
  await expect(page.getByRole('button', { name: new RegExp(updatedDeliverableName) }).first()).toBeVisible();
});

test('vincula tarefa e material a etapa e entregável no fluxo filmmaker', async ({ page }) => {
  const projectName = 'Projeto Relacoes E2E';
  const stageName = 'Roteiro E2E';
  const deliverableName = 'Pacote final E2E';
  const taskName = 'Revisar roteiro E2E';
  const resourceName = 'Link de aprovação E2E';

  await switchToFilmmaker(page);
  await createProject(page, projectName);
  await createStage(page, projectName, stageName);
  await createDeliverable(page, projectName, deliverableName);

  await page.goto('/app/tarefas');
  await page.getByRole('button', { name: 'Nova tarefa' }).click();
  await page.getByLabel(/T.*tulo/i).fill(taskName);
  await page.getByRole('button', { name: 'Mostrar avançado' }).click();
  await page.getByLabel('Projeto vinculado').selectOption({ label: projectName });
  await page.getByLabel('Atrelar a Etapa do Projeto').selectOption({ label: stageName });
  await page.locator('form').getByRole('button', { name: 'Criar tarefa' }).click();

  await expect(page.getByText(taskName).last()).toBeVisible();
  await expect(page.getByText(stageName).last()).toBeVisible();

  await page.goto('/app/arquivos');
  await page.getByRole('button', { name: 'Novo material' }).click();
  await page.getByLabel('Nome').fill(resourceName);
  await page.getByLabel('URL ou caminho').fill('https://example.com/filmmaker-e2e');
  await page.getByLabel('Contexto').selectOption('project_deliverable');
  await page.getByLabel('Item vinculado').selectOption({ label: deliverableName });
  await page.locator('form').getByRole('button', { name: 'Adicionar material' }).click();

  await expect(page.getByText(resourceName).last()).toBeVisible();
  await expect(page.getByText(deliverableName).last()).toBeVisible();
  await page.getByRole('button', { name: 'Abrir contexto' }).click();

  await expect(page).toHaveURL(/\/app\/producao/);
  await expect(page.getByText(deliverableName).last()).toBeVisible();
});
