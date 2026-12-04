"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { FullScreenLoader } from "./FullScreenLoader";

/**
 * Giriş yapmış VE bu veritabanında profili olan kullanıcıya izin verir.
 * - Giriş yoksa /giris
 * - Profil yoksa /profil-tamamla
 * Not: Asıl güvenlik Firestore kurallarındadır; bu yalnızca yönlendirmedir.
 */
export function RequireProfile({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/giris");
    else if (!profile) router.replace("/profil-tamamla");
  }, [loading, user, profile, router]);

  if (loading || !user || !profile) return <FullScreenLoader />;
  return <>{children}</>;
}
