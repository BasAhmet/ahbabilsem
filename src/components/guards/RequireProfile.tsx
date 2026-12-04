"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { FullScreenLoader } from "./FullScreenLoader";
import { ProfileErrorScreen } from "./ProfileErrorScreen";

/**
 * Giriş yapmış VE bu veritabanında profili olan kullanıcıya izin verir.
 * - Giriş yoksa /giris
 * - Profil yoksa /profil-tamamla
 * Not: Asıl güvenlik Firestore kurallarındadır; bu yalnızca yönlendirmedir.
 */
export function RequireProfile({ children }: { children: ReactNode }) {
  const { user, profile, loading, profileError } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || profileError) return;
    if (!user) router.replace("/giris");
    else if (!profile) router.replace("/profil-tamamla");
  }, [loading, user, profile, profileError, router]);

  if (!loading && user && profileError) return <ProfileErrorScreen />;
  if (loading || !user || !profile) return <FullScreenLoader />;
  return <>{children}</>;
}
