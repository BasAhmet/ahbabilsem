"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import Spinner from "./ui/Spinner";

/** Giriş yoksa /giris, bilsem profili yoksa /profil-tamamla. Profil olmadan uygulama verisine erişim yok. */
export default function AuthGate({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, profile, loading, isAdmin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/giris");
    else if (!profile) router.replace("/profil-tamamla");
    else if (adminOnly && !isAdmin) router.replace("/");
  }, [loading, user, profile, isAdmin, adminOnly, router]);

  if (loading || !user || !profile || (adminOnly && !isAdmin)) return <Spinner />;
  return <>{children}</>;
}
