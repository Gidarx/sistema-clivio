import { describe, expect, it } from 'vitest';
import {
  getDefaultEnabledModules,
  isWorkspaceModuleEnabled,
  normalizeEnabledModules,
  normalizeWorkspaceMode,
} from './workspaceMode';

describe('workspaceMode helpers', () => {
  it('falls back to social_media for invalid values', () => {
    expect(normalizeWorkspaceMode('unknown')).toBe('social_media');
  });

  it('injects base modules when normalizing enabled modules', () => {
    expect(normalizeEnabledModules('filmmaker', ['projects'])).toEqual([
      'dashboard',
      'clients',
      'tasks',
      'files',
      'settings',
      'calendar',
      'projects',
    ]);
  });

  it('checks module access from workspace settings', () => {
    const enabledModules = getDefaultEnabledModules('social_media');
    expect(isWorkspaceModuleEnabled({ workspaceMode: 'social_media', enabledModules }, 'contents')).toBe(true);
    expect(isWorkspaceModuleEnabled({ workspaceMode: 'social_media', enabledModules }, 'projects')).toBe(false);
  });
});
