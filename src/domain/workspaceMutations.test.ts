import { describe, expect, it } from 'vitest';
import { mockWorkspace } from '../mockData';
import { normalizeWorkspaceState } from '../data/workspaceRepository';
import {
  createClientMutation,
  createContentMutation,
  createProjectDeliverableMutation,
  createProjectMutation,
  createProjectStageMutation,
  createResourceMutation,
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
    expect(result.notification?.title).toBe('Workspace atualizado');
  });

  it('rejects empty workspace names', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');

    expect(() => updateWorkspaceMutation(state, '   ', 'user-1')).toThrow('Nome do workspace');
  });
});
