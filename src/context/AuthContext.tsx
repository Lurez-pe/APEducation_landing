import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { UserProfile, UserRole } from '../types/cms';

export interface AuthContextValue {
  isConfigured: boolean;
  isLoading: boolean;
  user: { id: string; email: string } | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
}

const Context = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setLoading] = useState(isSupabaseConfigured);

  const loadProfile = useCallback(async (currentSession: Session | null) => {
    setSession(currentSession);
    if (!currentSession || !supabase) {
      setProfile(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id,email,full_name,role,is_active')
        .eq('id', currentSession.user.id)
        .maybeSingle();
      if (error) {
        console.error('No se pudo cargar el perfil administrativo:', error.message);
        setProfile(null);
        return;
      }
      setProfile(data ? {
        id: data.id,
        email: data.email,
        fullName: data.full_name,
        role: data.role as UserRole,
        isActive: data.is_active,
      } : null);
    } catch (error) {
      console.error('No se pudo cargar el perfil administrativo:', error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    let alive = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (alive) void loadProfile(data.session);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      // Defer profile I/O until Supabase finishes its auth event callback.
      window.setTimeout(() => {
        if (alive) void loadProfile(nextSession);
      }, 0);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const value = useMemo<AuthContextValue>(() => ({
    isConfigured: isSupabaseConfigured,
    isLoading,
    user: session?.user ? { id: session.user.id, email: session.user.email || '' } : null,
    profile,
    isAdmin: profile?.role === 'admin' && profile.isActive === true,
    signIn: async (email, password) => {
      if (!supabase) return { error: 'Supabase no está configurado.' };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error?.message || null };
    },
    signOut: async () => {
      if (supabase) await supabase.auth.signOut();
    },
    resetPassword: async (email) => {
      if (!supabase) return { error: 'Supabase no está configurado.' };
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      return { error: error?.message || null };
    },
  }), [session, profile, isLoading]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useAuth() {
  const value = useContext(Context);
  if (!value) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return value;
}
