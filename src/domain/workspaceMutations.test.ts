import { describe, expect, it } from 'vitest';
import { mockWorkspace } from '../mockData';
import { normalizeWorkspaceState } from '../data/workspaceRepository';
import { createClientMutation, createResourceMutation } from './workspaceMutations';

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
});
