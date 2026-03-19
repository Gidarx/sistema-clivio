import React, { createContext, startTransition, useContext, useEffect, useMemo, useState } from 'react';
import { AuthChangeEvent, Session, User as SupabaseAuthUser } from '@supabase/supabase-js';
import { getEmailConfirmationRedirectUrl, getPasswordRecoveryRedirectUrl, isRecoverySearch } from './authHelpers';
import { getSupabaseBrowserClient, isSupabaseConfigured } from '../lib/supabase';
import { User } from '../types';
import { clearOperationalBrowserStateFromWindow } from '../utils/operationalStorage';
import { getPasswordPolicyError } from '../utils/passwordPolicy';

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
  isRecoveryMode: boolean;
  session: Session | null;
  authUser: SupabaseAuthUser | null;
  profile: User | null;
  authError: string | null;
  signIn: (input: SignInInput) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<{ requiresEmailConfirmation: boolean }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  updateProfile: (input: ProfileUpdateInput) => Promise<User>;
  clearAuthError: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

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

function mapAuthUserToProfile(user: SupabaseAuthUser): User {
  return {
    id: user.id,
    name: getUserName(user),
    email: user.email ?? '',
    role: typeof user.user_metadata?.role === 'string' ? user.user_metadata.role : 'manager',
    avatarUrl: typeof user.user_metadata?.avatar_url === 'string' ? user.user_metadata.avatar_url : undefined,
  };
}

async function ensurePublicUserProfile(user: SupabaseAuthUser) {
  const client = getSupabaseBrowserClient();
  const profile = mapAuthUserToProfile(user);
  const { data: existingProfile } = await client.from('users').select('*').eq('id', profile.id).maybeSingle();
  const { data, error } = await client
    .from('users')
    .upsert(
      {
        id: profile.id,
        name: profile.name || existingProfile?.name || getUserName(user),
        email: profile.email || existingProfile?.email || user.email || '',
        role: profile.role || existingProfile?.role || 'manager',
        avatar_url:
          profile.avatarUrl ??
          (typeof existingProfile?.avatar_url === 'string' ? existingProfile.avatar_url : null),
      },
      { onConflict: 'id' },
    )
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    avatarUrl: data.avatar_url ?? undefined,
  } satisfies User;
}

async function persistPublicUserProfile(profile: User) {
  const client = getSupabaseBrowserClient();
  const { data, error } = await client
    .from('users')
    .upsert(
      {
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        avatar_url: profile.avatarUrl ?? null,
      },
      { onConflict: 'id' },
    )
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    avatarUrl: data.avatar_url ?? undefined,
  } satisfies User;
}

export function AuthProvider({ children }: React.PropsWithChildren) {
  const isEnabled = isSupabaseConfigured();
  const [isLoading, setIsLoading] = useState(isEnabled);
  const [session, setSession] = useState<Session | null>(null);
  const [authUser, setAuthUser] = useState<SupabaseAuthUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isRecoveryMode, setIsRecoveryMode] = useState<boolean>(
    typeof window !== 'undefined' ? isRecoverySearch(window.location.search) : false,
  );

  useEffect(() => {
    if (!isEnabled) {
      setIsLoading(false);
      return;
    }

    const client = getSupabaseBrowserClient();

    const syncUser = async (nextSession: Session | null, event?: AuthChangeEvent) => {
      setSession(nextSession);
      setAuthUser(nextSession?.user ?? null);

      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      }

      if (!nextSession?.user) {
        clearOperationalBrowserStateFromWindow();
        startTransition(() => setProfile(null));
        if (event === 'SIGNED_OUT') {
          setIsRecoveryMode(false);
        }
        setIsLoading(false);
        return;
      }

      try {
        const ensuredProfile = await ensurePublicUserProfile(nextSession.user);
        startTransition(() => setProfile(ensuredProfile));
        setAuthError(null);
      } catch (error) {
        if (event !== 'SIGNED_OUT') {
          setAuthError(error instanceof Error ? error.message : 'Não foi possível sincronizar o perfil.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    client.auth
      .getSession()
      .then(({ data, error }) => {
        if (error) {
          setAuthError(error.message);
          setIsLoading(false);
          return;
        }
        void syncUser(data.session, 'INITIAL_SESSION');
      })
      .catch((error) => {
        setAuthError(error instanceof Error ? error.message : 'Não foi possível iniciar a sessão.');
        setIsLoading(false);
      });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'SIGNED_OUT') {
        setIsRecoveryMode(false);
      }
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true);
      }
      if (event === 'USER_UPDATED' && typeof window !== 'undefined' && !isRecoverySearch(window.location.search)) {
        setIsRecoveryMode(false);
      }
      void syncUser(nextSession, event);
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
    if (!isEnabled) return;
    const client = getSupabaseBrowserClient();
    const { error } = await client.auth.signOut();
    if (error) {
      setAuthError(error.message);
      throw error;
    }
    clearOperationalBrowserStateFromWindow();
    setIsRecoveryMode(false);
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
      throw new Error('Supabase não configurado para atualizar o perfil.');
    }

    const activeAuthUser = authUser;
    const activeProfile = profile;
    if (!activeAuthUser) {
      throw new Error('Sessão de usuário não encontrada.');
    }

    setAuthError(null);
    const client = getSupabaseBrowserClient();
    const nextProfile: User = {
      id: activeAuthUser.id,
      name: input.name?.trim() || activeProfile?.name || getUserName(activeAuthUser),
      email: input.email?.trim() || activeProfile?.email || activeAuthUser.email || '',
      role: input.role?.trim() || activeProfile?.role || (typeof activeAuthUser.user_metadata?.role === 'string' ? activeAuthUser.user_metadata.role : 'manager'),
      avatarUrl:
        input.avatarUrl === null
          ? undefined
          : input.avatarUrl ?? activeProfile?.avatarUrl ?? (typeof activeAuthUser.user_metadata?.avatar_url === 'string' ? activeAuthUser.user_metadata.avatar_url : undefined),
    };

    const metadataUpdates = {
      full_name: nextProfile.name,
      role: nextProfile.role,
      avatar_url: nextProfile.avatarUrl ?? null,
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

    const syncedProfile = await persistPublicUserProfile(nextProfile);
    setAuthUser(data.user ?? activeAuthUser);
    startTransition(() => setProfile(syncedProfile));
    return syncedProfile;
  };

  const clearAuthError = () => setAuthError(null);

  const value = useMemo<AuthContextValue>(
    () => ({
      isEnabled,
      isLoading,
      isRecoveryMode,
      session,
      authUser,
      profile,
      authError,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateProfile,
      clearAuthError,
    }),
    [authError, authUser, isEnabled, isLoading, isRecoveryMode, profile, session],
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
