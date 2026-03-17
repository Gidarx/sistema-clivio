import { describe, expect, it } from 'vitest';
import { createEmptyWorkspaceState, normalizeWorkspaceState } from './workspaceRepository';

describe('createEmptyWorkspaceState', () => {
  it('starts a new authenticated workspace without mock business data', () => {
    const state = createEmptyWorkspaceState({
      id: 'user-new',
      name: 'Ana Paula',
      email: 'ana@studio.com',
      role: 'Coordenacao',
    });

    expect(state.clients).toHaveLength(0);
    expect(state.campaigns).toHaveLength(0);
    expect(state.contents).toHaveLength(0);
    expect(state.projects).toHaveLength(0);
    expect(state.projectStages).toHaveLength(0);
    expect(state.projectDeliverables).toHaveLength(0);
    expect(state.tasks).toHaveLength(0);
    expect(state.resources).toHaveLength(0);
    expect(state.activities).toHaveLength(0);
    expect(state.notificationReads).toHaveLength(0);
    expect(state.users).toHaveLength(1);
    expect(state.settings.profileName).toBe('Ana Paula');
    expect(state.settings.profileEmail).toBe('ana@studio.com');
    expect(state.settings.workspaceMode).toBe('social_media');
    expect(state.settings.enabledModules).toContain('contents');
    expect(state.settings.notificationPreferences.digestEnabled).toBe(true);
    expect(state.settings.channels.length).toBeGreaterThan(0);
    expect(state.settings.contentTypes.length).toBeGreaterThan(0);
  });
});

describe('normalizeWorkspaceState', () => {
  it('hydrates workspace metadata and memberships for legacy local state', () => {
    const normalized = normalizeWorkspaceState({
      users: [
        {
          id: 'user-legacy',
          name: 'Ana',
          email: 'ana@studio.com',
          role: 'Social Media',
        },
      ],
      clients: [
        {
          id: 'client-legacy',
          name: 'Cliente',
          niche: 'Saude',
          description: 'Conta legado',
          plan: 'Mensal',
          status: 'active',
          primaryContact: 'Ana',
          phone: '11999999999',
          email: 'cliente@studio.com',
          socials: {},
          notes: '',
          startDate: '2026-03-10T10:00:00.000Z',
          monthlyContentQuota: 4,
        },
      ],
      campaigns: [],
      contents: [],
      projects: [
        {
          id: 'project-legacy',
          clientId: 'client-legacy',
          name: 'Filme Manifesto',
          type: 'brand_film',
          description: 'Projeto legado',
          objective: 'Lancar a narrativa da marca',
          status: 'pre_production',
          startDate: '2026-03-11T10:00:00.000Z',
          notes: '',
        },
      ],
      projectStages: [
        {
          id: 'project-stage-legacy',
          projectId: 'project-legacy',
          name: 'Roteiro',
          stageType: 'script',
          status: 'in_progress',
        },
      ],
      projectDeliverables: [
        {
          id: 'project-deliverable-legacy',
          projectId: 'project-legacy',
          name: 'Filme principal',
          format: '4K',
          version: 1,
          status: 'pending',
        },
      ],
      tasks: [],
      resources: [],
      activities: [],
      notificationReads: [],
      settings: {
        profileName: 'Ana',
        profileEmail: 'ana@studio.com',
        role: 'Social Media',
        workspaceMode: 'filmmaker',
        enabledModules: ['dashboard', 'clients', 'projects'],
        timezone: 'America/Sao_Paulo',
        weekStartsOn: 'monday',
        notificationDigest: '09:00',
        notificationPreferences: {
          digestEnabled: true,
          deadlineAlertsEnabled: true,
          activityAlertsEnabled: true,
          invitationAlertsEnabled: true,
        },
        channels: [],
        contentTypes: [],
      },
    } as never, 'user-legacy');

    expect(normalized.workspace?.id).toBe('workspace-demo');
    expect(normalized.memberships).toHaveLength(1);
    expect(normalized.memberships[0]?.role).toBe('admin');
    expect(normalized.clients[0]?.workspaceId).toBe('workspace-demo');
    expect(normalized.projects[0]?.workspaceId).toBe('workspace-demo');
    expect(normalized.projectStages[0]?.workspaceId).toBe('workspace-demo');
    expect(normalized.projectDeliverables[0]?.workspaceId).toBe('workspace-demo');
    expect(normalized.projects[0]?.createdById).toBe('user-legacy');
    expect(normalized.settings.workspaceMode).toBe('filmmaker');
    expect(normalized.settings.enabledModules).toEqual([
      'dashboard',
      'clients',
      'tasks',
      'files',
      'settings',
      'calendar',
      'projects',
    ]);
    expect(normalized.settings.notificationPreferences.deadlineAlertsEnabled).toBe(true);
  });
});
