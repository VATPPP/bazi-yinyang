"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCurrentProfile } from "@/lib/supabase/saved-charts";
import type { ProfileRow } from "@/lib/supabase/types";

interface AuthContextValue {
  configured: boolean;
  loading: boolean;
  user: User | null;
  profile: ProfileRow | null;
  isGuest: boolean;
  refreshProfile: () => Promise<void>;
  signInAsGuest: () => Promise<User>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [loading, setLoading] = useState(configured);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const supabase = createSupabaseBrowserClient();
      const row = await getCurrentProfile(supabase, userId);
      setProfile(row);
    } catch {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    if (!configured) return;

    const supabase = createSupabaseBrowserClient();
    let active = true;

    const hydrate = async () => {
      try {
        const {
          data: { user: initialUser },
        } = await supabase.auth.getUser();
        if (!active) return;
        setUser(initialUser);
        if (initialUser) {
          await loadProfile(initialUser.id);
        } else {
          setProfile(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void hydrate();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      setLoading(false);
      if (nextUser) {
        void loadProfile(nextUser.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [configured, loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (!configured || !user) return;
    await loadProfile(user.id);
  }, [configured, user, loadProfile]);

  const signInAsGuest = useCallback(async () => {
    if (!configured) {
      throw new Error("Supabase is not configured");
    }
    const supabase = createSupabaseBrowserClient();
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.user) {
      throw error ?? new Error("Anonymous sign-in failed");
    }
    setUser(data.user);
    await loadProfile(data.user.id);
    return data.user;
  }, [configured, loadProfile]);

  const signOut = useCallback(async () => {
    if (!configured) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, [configured]);

  const isGuest = Boolean(user?.is_anonymous);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      loading,
      user,
      profile,
      isGuest,
      refreshProfile,
      signInAsGuest,
      signOut,
    }),
    [configured, loading, user, profile, isGuest, refreshProfile, signInAsGuest, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
