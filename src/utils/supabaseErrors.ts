/**
 * Padrão unificado de erros de transporte transitórios do Supabase.
 * Inclui falhas de fetch, reset de conexão TCP e erros de rede genéricos.
 * Usado em workspaceService, AuthContext e AppContext.
 */
export const SUPABASE_TRANSPORT_FAILURE_PATTERN =
  /(failed to fetch|load failed|networkerror|network request failed|connection reset|connection aborted|connection closed|err_connection_reset|err_connection_aborted|err_connection_closed|the operation was aborted|network error|etimedout|econnreset|econnrefused|aborted)/i;

export function isTransientSupabaseTransportFailure(message: string, error?: unknown): boolean {
  // DOMException with name 'AbortError' is thrown when AbortController.abort() is called
  // (e.g. ERR_CONNECTION_ABORTED mapped by Chrome's network layer)
  if (error instanceof DOMException && error.name === 'AbortError') {
    return true;
  }
  return SUPABASE_TRANSPORT_FAILURE_PATTERN.test(message);
}

export function sanitizeUserFacingSupabaseErrorMessage(message: string): string {
  return message.replace(/^Supabase [^:]+:\s*/i, '').trim();
}

export function getUserFacingSupabaseSyncMessage(
  error: unknown,
  mode: 'boot' | 'mutation',
): string {
  const rawMessage =
    error instanceof Error ? error.message : typeof error === 'string' ? error : '';

  if (isTransientSupabaseTransportFailure(rawMessage)) {
    return mode === 'boot'
      ? 'Conexão com o Supabase indisponível no momento. Mantendo o último estado disponível.'
      : 'Não foi possível sincronizar com o Supabase agora. Verifique a conexão e tente novamente.';
  }

  const sanitized = sanitizeUserFacingSupabaseErrorMessage(rawMessage);
  if (sanitized.length > 0) {
    return sanitized;
  }

  return mode === 'boot'
    ? 'Não foi possível carregar os dados do workspace agora.'
    : 'Não foi possível sincronizar com o Supabase.';
}
