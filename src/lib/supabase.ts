import { createClient, SupabaseClient } from '@supabase/supabase-js';

export type SupabaseRuntimeConfig = {
  url?: string;
  publishableKey?: string;
  anonKey?: string;
  serviceRoleKey?: string;
  projectId?: string;
  disabled?: boolean;
};

function readEnvValue(key: string) {
  if (typeof process !== 'undefined' && process.env?.[key]) {
    return process.env[key];
  }

  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  if (metaEnv?.[key]) {
    return metaEnv[key];
  }

  return undefined;
}

export function getSupabaseRuntimeConfig(): SupabaseRuntimeConfig {
  return {
    url: readEnvValue('VITE_SUPABASE_URL') ?? readEnvValue('SUPABASE_URL'),
    publishableKey:
      readEnvValue('VITE_SUPABASE_PUBLISHABLE_KEY') ?? readEnvValue('SUPABASE_PUBLISHABLE_KEY'),
    anonKey: readEnvValue('VITE_SUPABASE_ANON_KEY') ?? readEnvValue('SUPABASE_ANON_KEY'),
    serviceRoleKey: readEnvValue('SUPABASE_SERVICE_ROLE_KEY'),
    projectId: readEnvValue('VITE_SUPABASE_PROJECT_ID') ?? readEnvValue('SUPABASE_PROJECT_ID'),
    disabled: (readEnvValue('VITE_DISABLE_SUPABASE') ?? readEnvValue('DISABLE_SUPABASE')) === 'true',
  };
}

export function isSupabaseConfigured() {
  const config = getSupabaseRuntimeConfig();
  return !config.disabled && Boolean(config.url && (config.publishableKey || config.anonKey));
}

function getSupabaseProjectRefFromUrl(url?: string) {
  if (!url) {
    return null;
  }

  try {
    return new URL(url).hostname.split('.')[0] ?? null;
  } catch {
    return null;
  }
}

function assertSupabaseConfig(config: SupabaseRuntimeConfig, requireServiceRole = false) {
  if (!config.url || (!config.publishableKey && !config.anonKey)) {
    throw new Error(
      'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY ou VITE_SUPABASE_ANON_KEY.',
    );
  }

  if (requireServiceRole && !config.serviceRoleKey) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY não definido para operação administrativa.');
  }
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseAuthStorageKey() {
  const config = getSupabaseRuntimeConfig();
  const projectRef = getSupabaseProjectRefFromUrl(config.url);
  return projectRef ? `sb-${projectRef}-auth-token` : null;
}

export function clearSupabasePersistedSessionStorage() {
  if (typeof window === 'undefined') {
    return;
  }

  const authStorageKey = getSupabaseAuthStorageKey();
  const candidateKeys = [
    authStorageKey,
    authStorageKey ? `${authStorageKey}-code-verifier` : null,
    'supabase.auth.token',
  ].filter((value): value is string => Boolean(value));

  for (const key of candidateKeys) {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  }
}

export function getSupabaseBrowserClient() {
  const config = getSupabaseRuntimeConfig();
  assertSupabaseConfig(config);

  if (!browserClient) {
    browserClient = createClient(config.url!, config.publishableKey ?? config.anonKey!, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    });
  }

  return browserClient;
}

export function createSupabaseNodeClient(options?: {
  useServiceRole?: boolean;
  requireServiceRole?: boolean;
}) {
  const config = getSupabaseRuntimeConfig();
  const useServiceRole = options?.useServiceRole ?? false;
  const requireServiceRole = options?.requireServiceRole ?? useServiceRole;
  assertSupabaseConfig(config, requireServiceRole);

  const key =
    useServiceRole && config.serviceRoleKey ? config.serviceRoleKey : (config.publishableKey ?? config.anonKey);

  return createClient(config.url!, key!, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}
