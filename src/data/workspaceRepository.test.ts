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
    expect(state.tasks).toHaveLength(0);
    expect(state.resources).toHaveLength(0);
    expect(state.activities).toHaveLength(0);
    expect(state.notificationReads).toHaveLength(0);
    expect(state.users).toHaveLength(1);
    expect(state.settings.profileName).toBe('Ana Paula');
    expect(state.settings.profileEmail).toBe('ana@studio.com');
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
      tasks: [],
      resources: [],
      activities: [],
      notificationReads: [],
      settings: {
        profileName: 'Ana',
        profileEmail: 'ana@studio.com',
        role: 'Social Media',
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
    } as never);

    expect(normalized.workspace?.id).toBe('workspace-demo');
    expect(normalized.memberships).toHaveLength(1);
    expect(normalized.memberships[0]?.role).toBe('admin');
    expect(normalized.clients[0]?.workspaceId).toBe('workspace-demo');
    expect(normalized.settings.notificationPreferences.deadlineAlertsEnabled).toBe(true);
  });
});
