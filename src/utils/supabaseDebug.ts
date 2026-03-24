type SupabaseDebugLevel = 'info' | 'warn' | 'error';

type SupabaseDebugPayload = Record<string, unknown>;

type SupabaseDebugEntry = {
  id: string;
  level: SupabaseDebugLevel;
  scope: string;
  message: string;
  timestamp: string;
  data: SupabaseDebugPayload;
};

type NavigatorWithConnection = Navigator & {
  connection?: {
    effectiveType?: string;
    rtt?: number;
    downlink?: number;
    saveData?: boolean;
  };
};

declare global {
  interface Window {
    __clivioSupabaseDebug?: {
      events: SupabaseDebugEntry[];
    };
  }
}

const MAX_DEBUG_EVENTS = 200;
let debugSequence = 0;

function readRuntimeSnapshot() {
  if (typeof window === 'undefined') {
    return {
      pathname: null,
      href: null,
      online: null,
      visibilityState: null,
      connection: null,
    };
  }

  const navigatorWithConnection = window.navigator as NavigatorWithConnection;

  return {
    pathname: window.location.pathname,
    href: window.location.href,
    online: window.navigator.onLine,
    visibilityState: typeof document !== 'undefined' ? document.visibilityState : null,
    connection: navigatorWithConnection.connection
      ? {
          effectiveType: navigatorWithConnection.connection.effectiveType ?? null,
          rtt: navigatorWithConnection.connection.rtt ?? null,
          downlink: navigatorWithConnection.connection.downlink ?? null,
          saveData: navigatorWithConnection.connection.saveData ?? null,
        }
      : null,
  };
}

function pushDebugEntry(entry: SupabaseDebugEntry) {
  if (typeof window === 'undefined') {
    return;
  }

  const store = window.__clivioSupabaseDebug ?? { events: [] };
  store.events.push(entry);
  if (store.events.length > MAX_DEBUG_EVENTS) {
    store.events.splice(0, store.events.length - MAX_DEBUG_EVENTS);
  }
  window.__clivioSupabaseDebug = store;
}

export function createSupabaseDebugId(prefix = 'supabase') {
  debugSequence += 1;
  return `${prefix}-${Date.now().toString(36)}-${debugSequence.toString(36)}`;
}

export function normalizeSupabaseDebugError(error: unknown) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: import.meta.env.DEV ? error.stack ?? null : null,
    };
  }

  if (typeof error === 'object' && error !== null) {
    const objectValue = error as Record<string, unknown>;
    return {
      name: typeof objectValue.name === 'string' ? objectValue.name : 'UnknownError',
      message: typeof objectValue.message === 'string' ? objectValue.message : JSON.stringify(objectValue),
      stack: import.meta.env.DEV && typeof objectValue.stack === 'string' ? objectValue.stack : null,
    };
  }

  return {
    name: 'UnknownError',
    message: typeof error === 'string' ? error : String(error),
    stack: null,
  };
}

export function logSupabaseDebug(
  level: SupabaseDebugLevel,
  scope: string,
  message: string,
  data: SupabaseDebugPayload = {},
) {
  const entry: SupabaseDebugEntry = {
    id: createSupabaseDebugId(scope.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'supabase'),
    level,
    scope,
    message,
    timestamp: new Date().toISOString(),
    data: {
      ...data,
      runtime: readRuntimeSnapshot(),
    },
  };

  pushDebugEntry(entry);

  const consoleMethod =
    level === 'error'
      ? console.error
      : level === 'warn'
        ? console.warn
        : console.info;

  consoleMethod(`[Clivio][Supabase][${scope}] ${message}`, entry);
  return entry;
}

