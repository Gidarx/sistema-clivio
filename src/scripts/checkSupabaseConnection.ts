import 'dotenv/config';
import { fetchWorkspaceStateFromSupabase } from '../data/supabase/workspaceService';
import {
  createSupabaseNodeClient,
  getSupabaseRuntimeConfig,
  hasSupabaseServiceRoleKey,
} from '../lib/supabase';

async function runPublicConnectivityProbe() {
  const config = getSupabaseRuntimeConfig();
  const apiKey = config.publishableKey ?? config.anonKey;

  if (!config.url || !apiKey) {
    throw new Error('Supabase não configurado para sonda pública.');
  }

  const probeUrl = new URL('/rest/v1/workspace_members?select=id&limit=1', config.url);
  const response = await fetch(probeUrl, {
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
    },
  });

  const responseBody = await response.text();
  if (![200, 401, 403].includes(response.status)) {
    throw new Error(`Sonda pública do Supabase falhou com HTTP ${response.status}: ${responseBody.slice(0, 160)}`);
  }

  console.log(`Supabase conectado: ${config.projectId ?? config.url}`);
  console.log(`probe_status=${response.status}`);
  console.log('Conectividade pública ok; verificação administrativa pulada porque SUPABASE_SERVICE_ROLE_KEY não está configurada.');
}

async function main() {
  const config = getSupabaseRuntimeConfig();

  if (!hasSupabaseServiceRoleKey()) {
    await runPublicConnectivityProbe();
    return;
  }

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
