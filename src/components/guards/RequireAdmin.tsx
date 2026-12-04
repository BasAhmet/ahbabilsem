"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { FullScreenLoader } from "./FullScreenLoader";

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, profile, isAdmin, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/giris");
    else if (!profile) router.replace("/profil-tamamla");
    else if (!isAdmin) router.replace("/");
  }, [loading, user, profile, isAdmin, router]);

  if (loading || !isAdmin) return <FullScreenLoader />;
  return <>{children}</>;
}
