import { describe, expect, it } from 'vitest';
import { mockWorkspace } from '../mockData';
import { normalizeWorkspaceState } from '../data/workspaceRepository';
import {
  archiveContentMutation,
  createClientMutation,
  createContentMutation,
  createProjectDeliverableMutation,
  createProjectMutation,
  createProjectStageMutation,
  createResourceMutation,
  updateContentMutation,
  updateSettingsMutation,
  updateWorkspaceMutation,
} from './workspaceMutations';

describe('workspaceMutations', () => {
  it('creates clients scoped to the current workspace', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');
    const result = createClientMutation(
      state,
      {
        name: 'Nova Marca',
        niche: 'Tech',
        description: 'Descricao',
        plan: 'Mensal',
        status: 'active',
        primaryContact: 'Paula',
        phone: '11911111111',
        email: 'paula@nova.com',
        socials: {},
        notes: '',
        startDate: '2026-03-13T12:00:00.000Z',
        monthlyContentQuota: 12,
        ownerId: 'user-1',
      },
      'user-1',
    );

    expect(result.nextState.clients[0]?.workspaceId).toBe(state.workspace?.id);
    expect(result.activity?.entityType).toBe('client');
  });

  it('drops the browser file reference from the persisted resource payload', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');
    const file = new File(['brief'], 'briefing.pdf', { type: 'application/pdf' });
    const resourceId = 'resource-test';

    const result = createResourceMutation(
      state,
      {
        name: 'Briefing interno',
        url: 'supabase://workspace-assets/workspace-demo/client/client-1/resource-test-briefing.pdf',
        kind: 'file',
        category: 'briefing',
        entityType: 'client',
        entityId: 'client-1',
        addedById: 'user-1',
        file: {
          storageProvider: 'supabase',
          bucketName: 'workspace-assets',
          storageKey: 'workspace-demo/client/client-1/resource-test-briefing.pdf',
          fileName: 'briefing.pdf',
          mimeType: 'application/pdf',
          sizeBytes: 5,
        },
        uploadFile: file,
      },
      'user-1',
      resourceId,
    );

    expect(result.result).toBe(resourceId);
    expect(result.nextState.resources[0]?.workspaceId).toBe(state.workspace?.id);
    expect('uploadFile' in (result.nextState.resources[0] as object)).toBe(false);
  });

  it('creates a linked task automatically when creating content', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');

    const result = createContentMutation(
      state,
      {
        title: 'Carrossel de lancamento',
        clientId: 'client-1',
        campaignId: 'campaign-1',
        type: 'carousel',
        channel: 'instagram',
        format: '',
        briefing: 'Transformar o manifesto em 6 cards.',
        caption: '',
        deadline: '2026-03-20T15:00:00.000Z',
        publishDate: '2026-03-22T18:00:00.000Z',
        assigneeId: 'user-1',
        priority: 'high',
        status: 'production',
        notes: 'Priorizar CTA final.',
        referenceLinks: [],
      },
      'user-1',
    );

    const createdContent = result.nextState.contents[0];
    const generatedTask = result.nextState.tasks[0];

    expect(createdContent?.id).toBe(result.result);
    expect(createdContent?.workspaceId).toBe(state.workspace?.id);
    expect(generatedTask?.contentId).toBe(createdContent?.id);
    expect(generatedTask?.clientId).toBe(createdContent?.clientId);
    expect(generatedTask?.campaignId).toBe(createdContent?.campaignId);
    expect(generatedTask?.title).toBe(`Produzir ${createdContent?.title}`);
    expect(generatedTask?.status).toBe('in_progress');
    expect(generatedTask?.workspaceId).toBe(state.workspace?.id);
  });

  it('keeps the linked task in sync when content changes without overwriting manual task copy', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');
    const createResult = createContentMutation(
      state,
      {
        title: 'Carrossel de lancamento',
        clientId: 'client-1',
        campaignId: 'campaign-1',
        type: 'carousel',
        channel: 'instagram',
        format: '',
        briefing: 'Transformar o manifesto em 6 cards.',
        caption: '',
        deadline: '2026-03-20T15:00:00.000Z',
        publishDate: '2026-03-22T18:00:00.000Z',
        assigneeId: 'user-1',
        priority: 'high',
        status: 'production',
        notes: 'Priorizar CTA final.',
        referenceLinks: [],
      },
      'user-1',
    );

    const contentId = createResult.result as string;
    const generatedTask = createResult.nextState.tasks.find((task) => task.contentId === contentId);
    expect(generatedTask).toBeTruthy();

    const customizedTaskState = {
      ...createResult.nextState,
      tasks: createResult.nextState.tasks.map((task) =>
        task.id === generatedTask?.id
          ? {
              ...task,
              title: 'Task customizada',
              description: 'Descricao customizada',
              notes: 'Observacoes customizadas',
            }
          : task,
      ),
    };

    const updateResult = updateContentMutation(
      customizedTaskState,
      contentId,
      {
        title: 'Carrossel aprovado',
        clientId: 'client-1',
        campaignId: 'campaign-1',
        type: 'carousel',
        channel: 'instagram',
        format: '',
        briefing: 'Nova estrutura do carrossel.',
        caption: '',
        deadline: '2026-03-24T18:30:00.000Z',
        publishDate: '2026-03-26T18:00:00.000Z',
        assigneeId: 'user-4',
        priority: 'urgent',
        status: 'published',
        notes: 'Atualizar CTA e prova social.',
        referenceLinks: [],
      },
      'user-2',
    );

    const syncedTask = updateResult.nextState.tasks.find((task) => task.contentId === contentId);
    expect(syncedTask?.title).toBe('Task customizada');
    expect(syncedTask?.description).toBe('Descricao customizada');
    expect(syncedTask?.notes).toBe('Observacoes customizadas');
    expect(syncedTask?.assigneeId).toBe('user-4');
    expect(syncedTask?.deadline).toBe('2026-03-24T18:30:00.000Z');
    expect(syncedTask?.priority).toBe('urgent');
    expect(syncedTask?.status).toBe('completed');
    expect(syncedTask?.updatedById).toBe('user-2');
  });

  it('cancels the linked task when content is archived', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');
    const createResult = createContentMutation(
      state,
      {
        title: 'Story de campanha',
        clientId: 'client-1',
        campaignId: 'campaign-1',
        type: 'story',
        channel: 'instagram',
        format: '',
        briefing: '',
        caption: '',
        deadline: '2026-03-21T10:00:00.000Z',
        publishDate: '2026-03-21T18:00:00.000Z',
        assigneeId: 'user-1',
        priority: 'medium',
        status: 'production',
        notes: '',
        referenceLinks: [],
      },
      'user-1',
    );

    const contentId = createResult.result as string;
    const archiveResult = archiveContentMutation(createResult.nextState, contentId, 'user-3');
    const archivedTask = archiveResult.nextState.tasks.find((task) => task.contentId === contentId);

    expect(archiveResult.nextState.contents.find((content) => content.id === contentId)?.status).toBe('archived');
    expect(archivedTask?.status).toBe('canceled');
    expect(archivedTask?.updatedById).toBe('user-3');
  });

  it('creates projects scoped to the current workspace', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');
    const result = createProjectMutation(
      state,
      {
        name: 'Filme manifesto TechWave',
        clientId: 'client-1',
        type: 'brand_film',
        description: 'Vídeo principal da nova fase da marca.',
        objective: 'Lançar posicionamento e abrir a campanha audiovisual.',
        status: 'pre_production',
        startDate: '2026-03-18T10:00:00.000Z',
        deliveryDate: '2026-03-28T16:00:00.000Z',
        assigneeId: 'user-1',
        notes: '',
      },
      'user-1',
    );

    expect(result.nextState.projects[0]?.workspaceId).toBe(state.workspace?.id);
    expect(result.activity?.entityType).toBe('project');
    expect(result.result).toMatch(/^project-/);
  });

  it('creates project stages scoped to the current workspace', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');
    const projectResult = createProjectMutation(
      state,
      {
        name: 'TechWave manifesto',
        clientId: 'client-1',
        type: 'brand_film',
        description: 'Filme principal da campanha.',
        objective: 'Abrir o lancamento audiovisual.',
        status: 'pre_production',
        startDate: '2026-03-18T10:00:00.000Z',
        deliveryDate: '2026-03-28T16:00:00.000Z',
        assigneeId: 'user-1',
        notes: '',
      },
      'user-1',
    );
    const nextState = projectResult.nextState;
    const projectId = projectResult.result as string;

    const result = createProjectStageMutation(
      nextState,
      {
        projectId,
        name: 'Captação principal',
        stageType: 'captacao',
        status: 'pending',
        startDate: '2026-03-20T08:00:00.000Z',
        endDate: '2026-03-20T18:00:00.000Z',
        assigneeId: 'user-4',
        notes: '',
      },
      'user-1',
    );

    expect(result.nextState.projectStages[0]?.workspaceId).toBe(state.workspace?.id);
    expect(result.activity?.entityType).toBe('project_stage');
    expect(result.result).toMatch(/^project-stage-/);
  });

  it('creates project deliverables scoped to the current workspace', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');
    const projectResult = createProjectMutation(
      state,
      {
        name: 'Bella hero film',
        clientId: 'client-2',
        type: 'hero_film',
        description: 'Peca principal do reposicionamento.',
        objective: 'Entregar master e cortes verticais.',
        status: 'production',
        startDate: '2026-03-18T10:00:00.000Z',
        deliveryDate: '2026-03-28T16:00:00.000Z',
        assigneeId: 'user-4',
        notes: '',
      },
      'user-1',
    );
    const nextState = projectResult.nextState;
    const projectId = projectResult.result as string;

    const result = createProjectDeliverableMutation(
      nextState,
      {
        projectId,
        name: 'Master final',
        format: '4K ProRes',
        version: 1,
        status: 'in_review',
        deliveryDate: '2026-03-28T16:00:00.000Z',
      },
      'user-1',
    );

    expect(result.nextState.projectDeliverables[0]?.workspaceId).toBe(state.workspace?.id);
    expect(result.activity?.entityType).toBe('project_deliverable');
    expect(result.result).toMatch(/^project-deliverable-/);
  });

  it('updates the workspace identity and regenerates the slug', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');

    const result = updateWorkspaceMutation(state, 'Operacao TechWave', 'user-3');

    expect(result.nextState.workspace?.name).toBe('Operacao TechWave');
    expect(result.nextState.workspace?.slug).toBe('operacao-techwave');
    expect(result.nextState.workspace?.updatedById).toBe('user-3');
    expect(result.activity?.entityType).toBe('workspace');
    expect(result.notification?.title).toBe('Workspace atualizado');
  });

  it('emits workspace activities when preferences change', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');

    const result = updateSettingsMutation(
      state,
      {
        ...state.settings,
        timezone: 'America/New_York',
      },
      'user-2',
    );

    expect(result.activity?.entityType).toBe('workspace');
    expect(result.activity?.entityId).toBe('workspace-settings');
  });

  it('rejects empty workspace names', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');

    expect(() => updateWorkspaceMutation(state, '   ', 'user-1')).toThrow('Nome do workspace');
  });
});
