import { describe, expect, it } from 'vitest';
import { mockWorkspace } from '../mockData';
import { normalizeWorkspaceState } from '../data/workspaceRepository';
import { buildWorkspaceNotifications } from './workspaceNotifications';

describe('workspaceNotifications', () => {
  it('builds unread notifications from invitations, deadlines and activity', () => {
    const state = normalizeWorkspaceState(mockWorkspace, 'user-1');
    const notifications = buildWorkspaceNotifications({
      state,
      currentUserId: 'user-1',
      currentWorkspaceRole: 'admin',
      incomingInvitations: [
        {
          id: 'invite-1',
          workspaceId: 'workspace-remote',
          email: 'thayla@crextio.com',
          role: 'manager',
          status: 'pending',
          invitedAt: '2026-03-12T09:00:00.000Z',
          workspaceName: 'Novo Workspace',
          invitedByName: 'Gideao',
        },
      ],
      now: new Date('2026-03-12T15:00:00.000Z'),
    });

    expect(notifications.some((item) => item.source === 'invitation')).toBe(true);
    expect(notifications.some((item) => item.source === 'deadline')).toBe(true);
    expect(notifications.some((item) => item.source === 'activity')).toBe(true);
    expect(notifications.every((item) => !item.readAt)).toBe(true);
  });

  it('marks notifications as read when a matching read state exists', () => {
    const state = normalizeWorkspaceState(
      {
        ...mockWorkspace,
        notificationReads: [
          {
            id: 'notification-read-1',
            workspaceId: 'workspace-demo',
            userId: 'user-1',
            notificationKey: 'activity:activity-1',
            readAt: '2026-03-12T16:00:00.000Z',
            createdAt: '2026-03-12T16:00:00.000Z',
            updatedAt: '2026-03-12T16:00:00.000Z',
          },
        ],
      },
      'user-1',
    );

    const notifications = buildWorkspaceNotifications({
      state,
      currentUserId: 'user-1',
      currentWorkspaceRole: 'admin',
      incomingInvitations: [],
      now: new Date('2026-03-12T18:00:00.000Z'),
    });

    expect(notifications.find((item) => item.key === 'activity:activity-1')?.readAt).toBe('2026-03-12T16:00:00.000Z');
  });
});
