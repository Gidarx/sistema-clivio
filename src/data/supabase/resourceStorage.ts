import { SupabaseClient } from '@supabase/supabase-js';
import { FileAsset, Resource, ResourceEntityType } from '../../types';

export const WORKSPACE_STORAGE_BUCKET = 'workspace-assets';
const SIGNED_URL_TTL_SECONDS = 60 * 10;

function sanitizePathSegment(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[^\w.\-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

export function buildWorkspaceStoragePath(
  workspaceId: string,
  entityType: ResourceEntityType,
  entityId: string,
  resourceId: string,
  fileName: string,
) {
  const normalizedName = sanitizePathSegment(fileName) || 'arquivo';
  return [workspaceId, entityType, entityId, `${resourceId}-${normalizedName}`].join('/');
}

export function buildStorageReferenceUrl(bucketName: string, storageKey: string) {
  return `supabase://${bucketName}/${storageKey}`;
}

export function getResourceDisplayLocation(resource: Resource) {
  if (resource.file?.storageProvider === 'supabase' && resource.file.storageKey) {
    return resource.file.fileName ?? resource.file.storageKey;
  }

  return resource.url;
}

export async function uploadWorkspaceResourceFile(
  client: SupabaseClient,
  params: {
    workspaceId: string;
    entityType: ResourceEntityType;
    entityId: string;
    resourceId: string;
    file: File;
  },
): Promise<{ url: string; file: FileAsset }> {
  const storageKey = buildWorkspaceStoragePath(
    params.workspaceId,
    params.entityType,
    params.entityId,
    params.resourceId,
    params.file.name,
  );

  const { error } = await client.storage.from(WORKSPACE_STORAGE_BUCKET).upload(storageKey, params.file, {
    cacheControl: '3600',
    upsert: false,
    contentType: params.file.type || undefined,
  });

  if (error) {
    throw new Error(`Supabase upload: ${error.message}`);
  }

  const url = buildStorageReferenceUrl(WORKSPACE_STORAGE_BUCKET, storageKey);

  return {
    url,
    file: {
      storageProvider: 'supabase',
      bucketName: WORKSPACE_STORAGE_BUCKET,
      storageKey,
      fileName: params.file.name,
      mimeType: params.file.type || undefined,
      sizeBytes: params.file.size,
      previewUrl: url,
    },
  };
}

export async function resolveResourceUrl(client: SupabaseClient, resource: Resource) {
  if (resource.kind === 'link' || resource.file?.storageProvider !== 'supabase' || !resource.file.storageKey) {
    return resource.url;
  }

  const bucketName = resource.file.bucketName ?? WORKSPACE_STORAGE_BUCKET;
  const { data, error } = await client.storage.from(bucketName).createSignedUrl(resource.file.storageKey, SIGNED_URL_TTL_SECONDS);

  if (error) {
    throw new Error(`Supabase signed URL: ${error.message}`);
  }

  return data.signedUrl;
}
