import 'dotenv/config';
import { mockWorkspace } from '../mockData';
import { DEFAULT_ACTOR_ID, normalizeWorkspaceState } from '../data/workspaceRepository';
import { seedWorkspaceStateToSupabase } from '../data/supabase/workspaceService';
import { createSupabaseNodeClient, getSupabaseRuntimeConfig } from '../lib/supabase';

async function main() {
  const config = getSupabaseRuntimeConfig();
  const client = createSupabaseNodeClient({ useServiceRole: true, requireServiceRole: true });

  await seedWorkspaceStateToSupabase(client, normalizeWorkspaceState(mockWorkspace), {
    updatedById: DEFAULT_ACTOR_ID,
  });

  console.log(`Workspace mock sincronizado com o projeto ${config.projectId ?? config.url}.`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
