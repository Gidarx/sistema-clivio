import { describe, expect, it } from 'vitest';
import {
  buildStorageReferenceUrl,
  buildWorkspaceStoragePath,
  getResourceDisplayLocation,
  WORKSPACE_STORAGE_BUCKET,
} from './resourceStorage';
import { Resource } from '../../types';

describe('resourceStorage helpers', () => {
  it('builds a workspace-aware storage path', () => {
    expect(buildWorkspaceStoragePath('workspace-1', 'content', 'content-2', 'resource-3', 'Briefing Final.pdf')).toBe(
      'workspace-1/content/content-2/resource-3-briefing-final.pdf',
    );
  });

  it('builds a supabase storage reference URL', () => {
    expect(buildStorageReferenceUrl(WORKSPACE_STORAGE_BUCKET, 'workspace-1/client/client-1/file.pdf')).toBe(
      'supabase://workspace-assets/workspace-1/client/client-1/file.pdf',
    );
  });

  it('prefers the file name when the resource comes from Supabase Storage', () => {
    const resource = {
      id: 'resource-1',
      workspaceId: 'workspace-1',
      name: 'Brand Guide',
      url: 'supabase://workspace-assets/workspace-1/client/client-1/brand-guide.pdf',
      kind: 'file',
      category: 'document',
      entityType: 'client',
      entityId: 'client-1',
      createdAt: '2026-03-13T10:00:00.000Z',
      file: {
        storageProvider: 'supabase',
        bucketName: WORKSPACE_STORAGE_BUCKET,
        storageKey: 'workspace-1/client/client-1/brand-guide.pdf',
        fileName: 'Brand Guide.pdf',
      },
    } satisfies Resource;

    expect(getResourceDisplayLocation(resource)).toBe('Brand Guide.pdf');
  });
});
