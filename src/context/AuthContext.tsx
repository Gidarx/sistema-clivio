import React, { createContext, startTransition, useContext, useEffect, useMemo, useState } from 'react';
import { AuthChangeEvent, Session, User as SupabaseAuthUser } from '@supabase/supabase-js';
import { getEmailConfirmationRedirectUrl, getPasswordRecoveryRedirectUrl, isRecoverySearch } from './authHelpers';
import { clearSupabasePersistedSessionStorage, getSupabaseBrowserClient, isSupabaseConfigured } from '../lib/supabase';
import { User } from '../types';
import { clearOperationalBrowserStateFromWindow } from '../utils/operationalStorage';
import { getPasswordPolicyError } from '../utils/passwordPolicy';
import { createSupabaseDebugId, logSupabaseDebug, normalizeSupabaseDebugError } from '../utils/supabaseDebug';

type SignInInput = {
  email: string;
  password: string;
};

type SignUpInput = SignInInput & {
  name: string;
};

type ProfileUpdateInput = {
  name?: string;
  email?: string;
  role?: string;
  avatarUrl?: string | null;
};

type AuthContextValue = {
  isEnabled: boolean;
  isLoading: boolean;
  isSigningOut: boolean;
  isRecoveryMode: boolean;
  session: Session | null;
  authUser: SupabaseAuthUser | null;
  profile: User | null;
  authError: string | null;
  signIn: (input: SignInInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<{ requiresEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  verifySensitiveAction: (password: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  updateProfile: (input: ProfileUpdateInput) => Promise<User>;
  clearAuthError: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type SignOutConfirmationSource = 'logout-error' | 'refresh-error' | 'session-read-error' | null;

type TransportFailureSignOutCheck = {
  confirmed: boolean;
  hadSession: boolean;
  sessionError: string | null;
  refreshError: string | null;
  confirmedSessionPresent: boolean | null;
  confirmationSource: SignOutConfirmationSource;
  sessionErrorStatus: number | null;
  sessionErrorCode: string | null;
  refreshErrorStatus: number | null;
  refreshErrorCode: string | null;
};

const MAX_PROFILE_AVATAR_DATA_URL_LENGTH = 200_000;

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const message = error.message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }
  }

  return 'Nao foi possivel concluir a operacao.';
}

function normalizeAvatarUrl(
  value?: string | null,
  options?: {
    allowDataUrl?: boolean;
    fallbackAvatarUrl?: string;
  },
) {
  const normalizedValue = value?.trim();
  if (!normalizedValue) {
    return options?.fallbackAvatarUrl;
  }

  if (normalizedValue.startsWith('data:')) {
    if (!options?.allowDataUrl) {
      return options?.fallbackAvatarUrl;
    }

    if (normalizedValue.length > MAX_PROFILE_AVATAR_DATA_URL_LENGTH) {
      throw new Error('A foto de perfil ficou grande demais. Use uma imagem menor.');
    }
  }

  return normalizedValue;
}

function describeAuthError(error: unknown) {
  if (typeof error === 'object' && error !== null) {
    const errorObject = error as Record<string, unknown>;
    return {
      name:
        typeof errorObject.name === 'string'
          ? errorObject.name
          : error instanceof Error
            ? error.name
            : 'UnknownError',
      message: getErrorMessage(error),
      status:
        typeof errorObject.status === 'number'
          ? errorObject.status
          : typeof errorObject.statusCode === 'number'
            ? errorObject.statusCode
            : null,
      code:
        typeof errorObject.code === 'string'
          ? errorObject.code
          : typeof errorObject.error_code === 'string'
            ? errorObject.error_code
            : null,
    };
  }

  return {
    name: error instanceof Error ? error.name : 'UnknownError',
    message: getErrorMessage(error),
    status: null,
    code: null,
  };
}

function isConfirmedSignedOutEvidence(error: unknown) {
  const details = describeAuthError(error);
  const haystack = [details.name, details.code, details.message]
    .filter((value): value is string => Boolean(value))
    .join(' ')
    .toLowerCase();

  return /(session_not_found|refresh_token_not_found|user_not_found|session not found|refresh token not found|invalid refresh token|user from sub claim in jwt does not exist)/.test(
    haystack,
  );
}

function summarizeSession(session: Session | null) {
  return {
    hasSession: Boolean(session),
    userId: session?.user?.id ?? null,
    expiresAt: session?.expires_at ?? null,
  };
}

async function confirmSignedOutAfterTransportFailure(
  client: ReturnType<typeof getSupabaseBrowserClient>,
  operationId: string,
): Promise<TransportFailureSignOutCheck> {
  const {
    data: { session: currentSession },
    error: sessionError,
  } = await client.auth.getSession();
  const sessionErrorDetails = sessionError ? describeAuthError(sessionError) : null;

  logSupabaseDebug('info', 'auth-signout', 'Transport failure sign-out verification started', {
    operationId,
    currentSession: summarizeSession(currentSession),
    sessionError: sessionError
      ? {
          ...normalizeSupabaseDebugError(sessionError),
          status: sessionErrorDetails?.status ?? null,
          code: sessionErrorDetails?.code ?? null,
        }
      : null,
  });

  if (sessionError && isConfirmedSignedOutEvidence(sessionError)) {
    return {
      confirmed: true,
      hadSession: Boolean(currentSession),
      sessionError: sessionErrorDetails?.message ?? null,
      refreshError: null,
      confirmedSessionPresent: currentSession ? true : null,
      confirmationSource: 'session-read-error',
      sessionErrorStatus: sessionErrorDetails?.status ?? null,
      sessionErrorCode: sessionErrorDetails?.code ?? null,
      refreshErrorStatus: null,
      refreshErrorCode: null,
    };
  }

  if (sessionError || !currentSession?.refresh_token) {
    return {
      confirmed: false,
      hadSession: Boolean(currentSession),
      sessionError: sessionErrorDetails?.message ?? null,
      refreshError: null,
      confirmedSessionPresent: currentSession ? true : null,
      confirmationSource: null,
      sessionErrorStatus: sessionErrorDetails?.status ?? null,
      sessionErrorCode: sessionErrorDetails?.code ?? null,
      refreshErrorStatus: null,
      refreshErrorCode: null,
    };
  }

  let refreshError: unknown = null;
  try {
    const refreshResult = await client.auth.refreshSession(currentSession);
    refreshError = refreshResult.error;
  } catch (error) {
    refreshError = error;
  }

  const refreshErrorDetails = refreshError ? describeAuthError(refreshError) : null;
  if (!refreshError) {
    return {
      confirmed: false,
      hadSession: true,
      sessionError: null,
      refreshError: null,
      confirmedSessionPresent: true,
      confirmationSource: null,
      sessionErrorStatus: null,
      sessionErrorCode: null,
      refreshErrorStatus: null,
      refreshErrorCode: null,
    };
  }

  if (isConfirmedSignedOutEvidence(refreshError)) {
    return {
      confirmed: true,
      hadSession: true,
      sessionError: null,
      refreshError: refreshErrorDetails?.message ?? null,
      confirmedSessionPresent: null,
      confirmationSource: 'refresh-error',
      sessionErrorStatus: null,
      sessionErrorCode: null,
      refreshErrorStatus: refreshErrorDetails?.status ?? null,
      refreshErrorCode: refreshErrorDetails?.code ?? null,
    };
  }

  const {
    data: { session: confirmedSession },
    error: confirmedSessionError,
  } = await client.auth.getSession();
  const confirmedSessionErrorDetails = confirmedSessionError ? describeAuthError(confirmedSessionError) : null;

  if (confirmedSessionError && isConfirmedSignedOutEvidence(confirmedSessionError)) {
    return {
      confirmed: true,
      hadSession: true,
      sessionError: confirmedSessionErrorDetails?.message ?? null,
      refreshError: refreshErrorDetails?.message ?? null,
      confirmedSessionPresent: null,
      confirmationSource: 'session-read-error',
      sessionErrorStatus: confirmedSessionErrorDetails?.status ?? null,
      sessionErrorCode: confirmedSessionErrorDetails?.code ?? null,
      refreshErrorStatus: refreshErrorDetails?.status ?? null,
      refreshErrorCode: refreshErrorDetails?.code ?? null,
    };
  }

  return {
    confirmed: false,
    hadSession: true,
    sessionError: confirmedSessionErrorDetails?.message ?? null,
    refreshError: refreshErrorDetails?.message ?? null,
    confirmedSessionPresent: Boolean(confirmedSession),
    confirmationSource: null,
    sessionErrorStatus: confirmedSessionErrorDetails?.status ?? null,
    sessionErrorCode: confirmedSessionErrorDetails?.code ?? null,
    refreshErrorStatus: refreshErrorDetails?.status ?? null,
    refreshErrorCode: refreshErrorDetails?.code ?? null,
  };
}

function getUserName(user: SupabaseAuthUser) {
  const metadataName = user.user_metadata?.full_name;
  if (typeof metadataName === 'string' && metadataName.trim().length > 0) {
    return metadataName.trim();
  }

  const emailPrefix = user.email?.split('@')[0]?.replace(/[._-]+/g, ' ') ?? 'Workspace User';
  return emailPrefix
    .split(' ')
    .filter(Boolean)
    .map((chunk) => chunk[0]?.toUpperCase() + chunk.slice(1))
    .join(' ');
}

function mapAuthUserToProfile(user: SupabaseAuthUser, fallbackAvatarUrl?: string): User {
  return {
    id: user.id,
    name: getUserName(user),
    email: user.email ?? '',
    role: typeof user.user_metadata?.role === 'string' ? user.user_metadata.role : 'manager',
    avatarUrl: normalizeAvatarUrl(
      typeof user.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : undefined,
      { fallbackAvatarUrl },
    ),
  };
}

function areProfilesEquivalent(left: User | null, right: User | null) {
  if (left === right) return true;
  if (!left || !right) return false;

  return (
    left.id === right.id &&
    left.name === right.name &&
    left.email === right.email &&
    left.role === right.role &&
    (left.avatarUrl ?? null) === (right.avatarUrl ?? null)
  );
}

export function AuthProvider({ children }: React.PropsWithChildren) {
  const isEnabled = isSupabaseConfigured();
  const [isLoading, setIsLoading] = useState(isEnabled);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authUser, setAuthUser] = useState<SupabaseAuthUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const profileRef = React.useRef<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isRecoveryMode, setIsRecoveryMode] = useState<boolean>(
    typeof window !== 'undefined' ? isRecoverySearch(window.location.search) : false,
  );

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  useEffect(() => {
    if (!isEnabled) {
      setIsLoading(false);
      return;
    }

      const client = getSupabaseBrowserClient();

      const hydratePublicAvatar = (userId: string) => {
        void (async () => {
          try {
            const { data, error } = await client
              .from('users')
              .select('avatar_url')
              .eq('id', userId)
              .maybeSingle();

            if (error) {
              logSupabaseDebug('warn', 'auth-session', 'Public profile avatar hydration failed', {
                userId,
                error: normalizeSupabaseDebugError(error),
              });
              return;
            }

            const nextAvatarUrl = normalizeAvatarUrl(data?.avatar_url, {
              allowDataUrl: true,
              fallbackAvatarUrl: profileRef.current?.avatarUrl,
            });

            if (nextAvatarUrl === profileRef.current?.avatarUrl) {
              return;
            }

            startTransition(() =>
              setProfile((currentProfile) =>
                currentProfile && currentProfile.id === userId
                  ? { ...currentProfile, avatarUrl: nextAvatarUrl }
                  : currentProfile,
              ),
            );
          } catch (error) {
            logSupabaseDebug('warn', 'auth-session', 'Public profile avatar hydration threw', {
              userId,
              error: normalizeSupabaseDebugError(error),
            });
          }
        })();
      };

      const syncUser = (nextSession: Session | null, event?: AuthChangeEvent) => {
        setSession(nextSession);
      setAuthUser(nextSession?.user ?? null);

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      }

      if (!nextSession?.user) {
        clearOperationalBrowserStateFromWindow();
        startTransition(() => setProfile((currentProfile) => (currentProfile ? null : currentProfile)));
        if (event === 'SIGNED_OUT') {
          setIsRecoveryMode(false);
        }
          setIsLoading(false);
          return;
        }

        const ensuredProfile = mapAuthUserToProfile(nextSession.user, profileRef.current?.avatarUrl);
        startTransition(() =>
          setProfile((currentProfile) => (areProfilesEquivalent(currentProfile, ensuredProfile) ? currentProfile : ensuredProfile)),
        );
        hydratePublicAvatar(nextSession.user.id);
        setAuthError(null);
        setIsLoading(false);
      };

    client.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          logSupabaseDebug('error', 'auth-session', 'Initial session load failed', {
            error: normalizeSupabaseDebugError(error),
          });
          setAuthError(error.message);
          setIsLoading(false);
          return;
        }
        logSupabaseDebug('info', 'auth-session', 'Initial session resolved', {
          event: 'INITIAL_SESSION',
          session: summarizeSession(data.session),
        });
        syncUser(data.session, 'INITIAL_SESSION');
      })
      .catch((error) => {
        logSupabaseDebug('error', 'auth-session', 'Initial session request threw', {
          error: normalizeSupabaseDebugError(error),
        });
        setAuthError(error instanceof Error ? error.message : 'N\u00e3o foi poss\u00edvel iniciar a sess\u00e3o.');
        setIsLoading(false);
      });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (event !== 'TOKEN_REFRESHED') {
        logSupabaseDebug('info', 'auth-session', 'Auth state changed', {
          event,
          session: summarizeSession(nextSession),
        });
      }
      if (event === 'SIGNED_OUT') {
        setIsRecoveryMode(false);
      }
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      }
      if (event === 'USER_UPDATED' && typeof window !== 'undefined' && !isRecoverySearch(window.location.search)) {
        setIsRecoveryMode(false);
      }
      syncUser(nextSession, event);
    });

    return () => subscription.unsubscribe();
  }, [isEnabled]);

  const signIn = async ({ email, password }: SignInInput) => {
    if (!isEnabled) return;
    setAuthError(null);
    const client = getSupabaseBrowserClient();
    const { error } = await client.auth.signInWithPassword({ email, password });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const signUp = async ({ name, email, password }: SignUpInput) => {
    if (!isEnabled) {
      return { requiresEmailConfirmation: false };
    }

    const passwordPolicyError = getPasswordPolicyError(password);
    if (passwordPolicyError) {
      setAuthError(passwordPolicyError);
      throw new Error(passwordPolicyError);
    }

    setAuthError(null);
    const client = getSupabaseBrowserClient();
    const emailRedirectTo = typeof window !== 'undefined' ? getEmailConfirmationRedirectUrl(window.location.origin) : undefined;
    const { data, error } = await client.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
        data: {
          full_name: name,
          role: 'manager',
        },
      },
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }

    return {
      requiresEmailConfirmation: !data.session,
    };
  };

  const signOut = async () => {
    if (!isEnabled || isSigningOut) return;
    setAuthError(null);
    setIsSigningOut(true);
    const operationId = createSupabaseDebugId('auth-signout');
    const clearLocalSessionState = () => {
      clearSupabasePersistedSessionStorage();
      clearOperationalBrowserStateFromWindow();
      setSession(null);
      setAuthUser(null);
      setIsRecoveryMode(false);
      startTransition(() => setProfile((currentProfile) => (currentProfile ? null : currentProfile)));
    };
    const scheduleLocalAuthRedirect = () => {
      if (typeof window === 'undefined') {
        return;
      }

      window.setTimeout(() => {
        window.location.replace('/auth');
      }, 0);
    };

    try {
      const client = getSupabaseBrowserClient();
      logSupabaseDebug('info', 'auth-signout', 'Local sign-out started', {
        operationId,
        authUserId: authUser?.id ?? null,
        session: summarizeSession(session),
        requestedScope: 'local',
      });
      try {
        const { error } = await client.auth.signOut({ scope: 'local' });
        if (error) {
          if (isConfirmedSignedOutEvidence(error)) {
            const errorDetails = describeAuthError(error);
            clearLocalSessionState();
            logSupabaseDebug(
              'info',
              'auth-signout',
              'Local sign-out returned terminal session evidence and was accepted as complete',
              {
                operationId,
                authUserId: authUser?.id ?? null,
                error: {
                  ...normalizeSupabaseDebugError(error),
                  status: errorDetails.status,
                  code: errorDetails.code,
                },
              },
            );
            return;
          }
          throw error;
        }
        clearLocalSessionState();
        logSupabaseDebug('info', 'auth-signout', 'Local sign-out completed', {
          operationId,
          authUserId: authUser?.id ?? null,
          requestedScope: 'local',
        });
      } catch (error) {
        logSupabaseDebug('warn', 'auth-signout', 'Local sign-out request failed, starting verification', {
          operationId,
          authUserId: authUser?.id ?? null,
          error: normalizeSupabaseDebugError(error),
          session: summarizeSession(session),
        });
        const transportCheck = await confirmSignedOutAfterTransportFailure(client, operationId);
        logSupabaseDebug(
          transportCheck.confirmed ? 'info' : 'warn',
          'auth-signout',
          transportCheck.confirmed ? 'Transport failure sign-out verification confirmed logout' : 'Transport failure sign-out verification could not confirm logout',
          {
            operationId,
            authUserId: authUser?.id ?? null,
            transportCheck,
          },
        );
        if (transportCheck.confirmed) {
          clearLocalSessionState();
          return;
        }

        const baseMessage = getErrorMessage(error);
        const isTransportFailure = /(failed to fetch|load failed|networkerror|network request failed)/i.test(baseMessage);
        if (isTransportFailure) {
          clearLocalSessionState();
          logSupabaseDebug('warn', 'auth-signout', 'Local sign-out fallback cleared browser session after transport failure', {
            operationId,
            authUserId: authUser?.id ?? null,
            error: normalizeSupabaseDebugError(error),
            transportCheck,
          });
          scheduleLocalAuthRedirect();
          return;
        }

        const message = baseMessage;
        setAuthError(message);
        logSupabaseDebug('error', 'auth-signout', 'Local sign-out failed', {
          operationId,
          authUserId: authUser?.id ?? null,
          error: normalizeSupabaseDebugError(error),
          transportCheck,
        });
        throw error instanceof Error ? error : new Error(message);
      }
    } finally {
      setIsSigningOut(false);
    }
  };

  const verifySensitiveAction = async (password: string) => {
    if (!isEnabled) {
      throw new Error('Sessao autenticada obrigatoria para confirmar esta acao.');
    }

    const activeAuthUser = authUser;
    const email = activeAuthUser?.email?.trim();
    if (!email) {
      throw new Error('Email da sessao atual nao foi encontrado.');
    }

    const normalizedPassword = password.trim();
    if (!normalizedPassword) {
      throw new Error('Digite sua senha atual para continuar.');
    }

    setAuthError(null);
    const client = getSupabaseBrowserClient();
    const { error } = await client.auth.signInWithPassword({
      email,
      password: normalizedPassword,
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const requestPasswordReset = async (email: string) => {
    if (!isEnabled) return;
    setAuthError(null);
    const client = getSupabaseBrowserClient();
    const redirectTo = typeof window !== 'undefined' ? getPasswordRecoveryRedirectUrl(window.location.origin) : undefined;
    const { error } = await client.auth.resetPasswordForEmail(email, redirectTo ? { redirectTo } : undefined);
    if (error) {
      setAuthError(error.message);
      throw error;
    }
  };

  const updatePassword = async (password: string) => {
    if (!isEnabled) return;

    const passwordPolicyError = getPasswordPolicyError(password);
    if (passwordPolicyError) {
      setAuthError(passwordPolicyError);
      throw new Error(passwordPolicyError);
    }

    setAuthError(null);
    const client = getSupabaseBrowserClient();
    const { error } = await client.auth.updateUser({ password });
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    setIsRecoveryMode(false);
  };

  const updateProfile = async (input: ProfileUpdateInput) => {
    if (!isEnabled) {
      throw new Error('Supabase n\u00e3o configurado para atualizar o perfil.');
    }

    const activeAuthUser = authUser;
    const activeProfile = profile;
    if (!activeAuthUser) {
      throw new Error('Sess\u00e3o de usu\u00e1rio n\u00e3o encontrada.');
    }

    setAuthError(null);
    const client = getSupabaseBrowserClient();
    const nextProfile: User = {
      id: activeAuthUser.id,
      name: input.name?.trim() || activeProfile?.name || getUserName(activeAuthUser),
      email: input.email?.trim() || activeProfile?.email || activeAuthUser.email || '',
      role:
        input.role?.trim() ||
        activeProfile?.role ||
        (typeof activeAuthUser.user_metadata?.role === 'string' ? activeAuthUser.user_metadata.role : 'manager'),
      avatarUrl:
        input.avatarUrl === null
          ? undefined
          : normalizeAvatarUrl(input.avatarUrl, {
              allowDataUrl: true,
              fallbackAvatarUrl: normalizeAvatarUrl(
                activeProfile?.avatarUrl ??
                  (typeof activeAuthUser.user_metadata?.avatar_url === 'string'
                    ? activeAuthUser.user_metadata.avatar_url
                    : undefined),
                {
                  allowDataUrl: true,
                },
              ),
            }),
    };

    const metadataUpdates = {
      full_name: nextProfile.name,
      role: nextProfile.role,
    };

    const shouldUpdateEmail = Boolean(input.email && input.email.trim() && input.email.trim() !== activeAuthUser.email);
    const { data, error } = await client.auth.updateUser({
      ...(shouldUpdateEmail ? { email: nextProfile.email } : {}),
      data: metadataUpdates,
    });

    if (error) {
      setAuthError(error.message);
      throw error;
    }

    if (Object.prototype.hasOwnProperty.call(input, 'avatarUrl')) {
      const { error: avatarError } = await client
        .from('users')
        .update({ avatar_url: nextProfile.avatarUrl ?? null })
        .eq('id', activeAuthUser.id);

      if (avatarError) {
        setAuthError(avatarError.message);
        throw avatarError;
      }
    }

    const updatedAuthUser = data.user ?? activeAuthUser;
    const syncedProfile: User = {
      id: updatedAuthUser.id,
      name: nextProfile.name,
      email: shouldUpdateEmail ? nextProfile.email : updatedAuthUser.email ?? nextProfile.email,
      role: nextProfile.role,
      avatarUrl: nextProfile.avatarUrl,
    };

    setAuthUser(updatedAuthUser);
    startTransition(() =>
      setProfile((currentProfile) => (areProfilesEquivalent(currentProfile, syncedProfile) ? currentProfile : syncedProfile)),
    );
    return syncedProfile;
  };

  const clearAuthError = () => setAuthError(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      isEnabled,
      isLoading,
      isSigningOut,
      isRecoveryMode,
      session,
      authUser,
      profile,
      authError,
      signIn,
      signUp,
      signOut,
      verifySensitiveAction,
      requestPasswordReset,
      updatePassword,
      updateProfile,
      clearAuthError,
    }),
    [authError, authUser, isEnabled, isLoading, isRecoveryMode, isSigningOut, profile, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used inside AuthProvider');
  }
  return context;
}
