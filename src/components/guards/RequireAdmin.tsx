"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { FullScreenLoader } from "./FullScreenLoader";
import { ProfileErrorScreen } from "./ProfileErrorScreen";

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, profile, isAdmin, loading, profileError } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading || profileError) return;
    if (!user) router.replace("/giris");
    else if (!profile) router.replace("/profil-tamamla");
    else if (!isAdmin) router.replace("/");
  }, [loading, user, profile, isAdmin, profileError, router]);

  if (!loading && user && profileError) return <ProfileErrorScreen />;
  if (loading || !isAdmin) return <FullScreenLoader />;
  return <>{children}</>;
}
