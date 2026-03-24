import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_REQUEST_TIMEOUT_MS = 15_000;

function createFetchWithTimeout(timeoutMs: number): typeof fetch {
  return (input, init) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const signal = init?.signal
      ? (AbortSignal as unknown as { any: (signals: AbortSignal[]) => AbortSignal }).any
        ? (AbortSignal as unknown as { any: (signals: AbortSignal[]) => AbortSignal }).any([init.signal, controller.signal])
        : controller.signal
      : controller.signal;

    return fetch(input, {
      ...init,
      // keepalive:false tells Chrome NOT to reuse stale HTTP/2 connections
      // for these requests. Supabase sends HTTP/2 GOAWAY frames when connections
      // go idle, and Chrome reusing them causes ERR_CONNECTION_ABORTED/CLOSED.
      keepalive: false,
      // Supabase REST and Auth use Bearer tokens in headers, not cookies.
      // We force omit to prevent the browser from sending massive cached
      // localhost developer cookies to the Vite dev server proxy, which
      // triggers 431 Request Header Fields Too Large errors.
      credentials: 'omit',
      signal,
    }).finally(() => clearTimeout(timer));

  };
}

export type SupabaseRuntimeConfig = {
  url?: string;
  publishableKey?: string;
  anonKey?: string;
  serviceRoleKey?: string;
  projectId?: string;
  disabled?: boolean;
};

const SUPABASE_PLACEHOLDER_VALUES = new Set([
  'PREENCHER_NO_DASHBOARD_DO_SUPABASE',
  'YOUR_SUPABASE_SERVICE_ROLE_KEY',
  'YOUR_SERVICE_ROLE_KEY',
]);

function normalizeSupabaseEnvValue(value?: string) {
  const normalizedValue = value?.trim();
  if (!normalizedValue) {
    return undefined;
  }

  if (SUPABASE_PLACEHOLDER_VALUES.has(normalizedValue)) {
    return undefined;
  }

  return normalizedValue;
}

function readEnvValue(key: string) {
  if (typeof process !== 'undefined' && process.env?.[key]) {
    return normalizeSupabaseEnvValue(process.env[key]);
  }

  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  if (metaEnv?.[key]) {
    return normalizeSupabaseEnvValue(metaEnv[key]);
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

export function hasSupabaseServiceRoleKey() {
  return Boolean(getSupabaseRuntimeConfig().serviceRoleKey);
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
    // In development (Vite dev server), route all Supabase requests through the
    // local Vite proxy instead of directly to Supabase. This breaks the Chrome/Kong
    // HTTP/2 session-drop bug where authenticated REST calls fail with
    // ERR_CONNECTION_CLOSED after unauthenticated calls share the same H2 connection.
    const clientUrl =
      import.meta.env.DEV && typeof window !== 'undefined'
        ? window.location.origin
        : config.url!;

    browserClient = createClient(clientUrl, config.publishableKey ?? config.anonKey!, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
      global: {
        fetch: createFetchWithTimeout(SUPABASE_REQUEST_TIMEOUT_MS),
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
