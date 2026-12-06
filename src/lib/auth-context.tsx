"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { onIdTokenChanged, signOut, type User } from "firebase/auth";
import { auth, initAnalytics } from "./firebase";
import { fetchProfile } from "./profile";
import type { UserProfile } from "@/types";

interface AuthCtx {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);
export const TOKEN_COOKIE = "bilsem_token";

function writeTokenCookie(token: string | null) {
  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  if (token) document.cookie = `${TOKEN_COOKIE}=${token}; path=/; max-age=3600; SameSite=Lax${secure}`;
  else document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; SameSite=Lax${secure}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const loadedUid = useRef<string | null>(null);

  useEffect(() => {
    initAnalytics();
    // onIdTokenChanged: token yenilenince çerez de güncellenir (sunucu tarafı admin koruması için).
    return onIdTokenChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        writeTokenCookie(null);
        loadedUid.current = null;
        setProfile(null);
        setLoading(false);
        return;
      }
      writeTokenCookie(await u.getIdToken());
      // Profil yalnızca kullanıcı değişince okunur (saatlik token yenilemesi okuma harcamaz).
      if (loadedUid.current !== u.uid) {
        loadedUid.current = u.uid;
        try {
          setProfile(await fetchProfile(u.uid));
        } catch {
          setProfile(null);
        }
      }
      setLoading(false);
    });
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return;
    setProfile(await fetchProfile(auth.currentUser.uid));
  }, []);

  const logout = useCallback(async () => {
    writeTokenCookie(null);
    sessionStorage.clear(); // oturum önbelleğini temizle
    await signOut(auth);
  }, []);

  const value = useMemo(
    () => ({ user, profile, loading, isAdmin: profile?.role === "admin", refreshProfile, logout }),
    [user, profile, loading, refreshProfile, logout]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth, AuthProvider içinde kullanılmalı");
  return c;
}
