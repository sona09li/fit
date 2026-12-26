import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authConfigured, googleAuthEnabled, supabase } from '../lib/supabase.js';

const AuthContext = createContext(null);
const PROFILE_COLUMNS = 'id, full_name, preferred_fashion, favorite_colours, fashion_interests, avatar_style, onboarding_complete, updated_at';
const EXPIRE_SESSION_ON_RELOAD = 'fitcheck-expire-session-on-reload';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(authConfigured);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState('');
  const user = session?.user || null;

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return undefined;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthLoading(false);
    });

    const expireSession = window.sessionStorage.getItem(EXPIRE_SESSION_ON_RELOAD) === 'true';
    if (expireSession) {
      window.sessionStorage.removeItem(EXPIRE_SESSION_ON_RELOAD);
      supabase.auth.signOut().finally(() => {
        if (!active) return;
        setSession(null);
        setAuthLoading(false);
      });
    } else {
      supabase.auth.getSession().then(({ data, error }) => {
        if (!active) return;
        if (error) setProfileError(error.message);
        setSession(data.session);
        setAuthLoading(false);
      });
    }

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !user?.id) {
      setProfile(null);
      setProfileLoading(false);
      return undefined;
    }

    let active = true;
    setProfileLoading(true);
    setProfileError('');
    supabase.from('fitcheck_profiles').select(PROFILE_COLUMNS).eq('id', user.id).maybeSingle().then(({ data, error }) => {
      if (!active) return;
      setProfile(data);
      setProfileError(error?.message || '');
      setProfileLoading(false);
    });

    return () => { active = false; };
  }, [user?.id]);

  const value = useMemo(() => ({
    configured: authConfigured,
    googleAuthEnabled,
    user,
    session,
    profile,
    profileError,
    loading: authLoading || profileLoading,
    signIn: async ({ email, password, rememberMe }) => {
      if (!supabase) throw new Error('Authentication is not configured. Add the Supabase environment values to enable sign-in.');
      const result = await supabase.auth.signInWithPassword({ email, password });
      if (!result.error) {
        if (rememberMe) window.sessionStorage.removeItem(EXPIRE_SESSION_ON_RELOAD);
        else window.sessionStorage.setItem(EXPIRE_SESSION_ON_RELOAD, 'true');
      }
      return result;
    },
    signUp: ({ fullName, email, password }) => {
      if (!supabase) throw new Error('Authentication is not configured. Add the Supabase environment values to enable sign-up.');
      return supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/onboarding`,
        },
      });
    },
    signInWithGoogle: () => {
      if (!supabase) throw new Error('Authentication is not configured.');
      return supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: `${window.location.origin}/` } });
    },
    sendPasswordReset: (email) => {
      if (!supabase) throw new Error('Authentication is not configured.');
      return supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/update-password` });
    },
    updatePassword: (password) => {
      if (!supabase) throw new Error('Authentication is not configured.');
      return supabase.auth.updateUser({ password });
    },
    signOut: () => {
      window.sessionStorage.removeItem(EXPIRE_SESSION_ON_RELOAD);
      return supabase?.auth.signOut();
    },
    saveAccountProfile: async (changes) => {
      if (!supabase || !user?.id) throw new Error('Sign in before saving account preferences.');
      const current = {
        id: user.id,
        full_name: profile?.full_name ?? user.user_metadata?.full_name ?? '',
        preferred_fashion: profile?.preferred_fashion ?? 'All styles',
        favorite_colours: profile?.favorite_colours ?? [],
        fashion_interests: profile?.fashion_interests ?? [],
        avatar_style: profile?.avatar_style ?? 'classic',
        onboarding_complete: profile?.onboarding_complete ?? false,
        ...changes,
        updated_at: new Date().toISOString(),
      };
      const { data, error } = await supabase.from('fitcheck_profiles').upsert(current, { onConflict: 'id' }).select(PROFILE_COLUMNS).single();
      if (error) throw error;
      setProfile(data);
      return data;
    },
  }), [session, user, profile, profileError, authLoading, profileLoading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}