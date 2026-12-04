"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, signOut as fbSignOut, type User } from "firebase/auth";
import { auth, initAnalytics } from "@/lib/firebase";
import { getProfile } from "@/services/users";
import type { UserProfile } from "@/types";

interface AuthState {
  user: User | null;
  profile: UserProfile | null;
  /** Auth durumu ve profil sorgusu bitene kadar true */
  loading: boolean;
  /** Profil okunamadıysa (veritabanı yok, kurallar yüklenmemiş, ağ sorunu...) hata kodu */
  profileError: string | null;
  isAdmin: boolean;
  refreshProfile: () => Promise<void>;
  retryProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (u: User) => {
    setProfileError(null);
    try {
      setProfile(await getProfile(u.uid));
    } catch (err) {
      console.error("Profil okunamadı:", err);
      setProfile(null);
      setProfileError((err as { code?: string })?.code ?? "unknown");
    }
  }, []);

  useEffect(() => {
    initAnalytics();
    return onAuthStateChanged(auth, async (u) => {
      setLoading(true);
      setUser(u);
      if (u) {
        await loadProfile(u);
      } else {
        setProfile(null);
        setProfileError(null);
      }
      setLoading(false);
    });
  }, [loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) await loadProfile(auth.currentUser);
  }, [loadProfile]);

  const retryProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    await loadProfile(auth.currentUser);
    setLoading(false);
  }, [loadProfile]);

  const signOut = useCallback(async () => {
    await fbSignOut(auth);
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      profile,
      loading,
      profileError,
      isAdmin: profile?.role === "admin",
      refreshProfile,
      retryProfile,
      signOut,
    }),
    [user, profile, loading, profileError, refreshProfile, retryProfile, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth, AuthProvider içinde kullanılmalı");
  return ctx;
}
