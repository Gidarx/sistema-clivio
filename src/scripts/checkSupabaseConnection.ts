import 'dotenv/config';
import { fetchWorkspaceStateFromSupabase } from '../data/supabase/workspaceService';
import { createSupabaseNodeClient, getSupabaseRuntimeConfig } from '../lib/supabase';

async function main() {
  const config = getSupabaseRuntimeConfig();
  const client = createSupabaseNodeClient({ useServiceRole: true, requireServiceRole: true });
  const { data: workspaceRow, error } = await client.from('workspaces').select('id').limit(1).maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!workspaceRow?.id) {
    console.log(`Supabase conectado: ${config.projectId ?? config.url}`);
    console.log('Nenhum workspace cadastrado ainda.');
    return;
  }

  const workspace = await fetchWorkspaceStateFromSupabase(client, workspaceRow.id);

  console.log(`Supabase conectado: ${config.projectId ?? config.url}`);
  console.log(`workspace=${workspace.workspace?.id ?? 'n/a'}`);
  console.log(`users=${workspace.users.length}`);
  console.log(`clients=${workspace.clients.length}`);
  console.log(`campaigns=${workspace.campaigns.length}`);
  console.log(`contents=${workspace.contents.length}`);
  console.log(`tasks=${workspace.tasks.length}`);
  console.log(`resources=${workspace.resources.length}`);
  console.log(`activities=${workspace.activities.length}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
