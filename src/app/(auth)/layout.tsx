"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { FullScreenLoader } from "@/components/guards/FullScreenLoader";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Zaten giriş yapmışsa ana sayfaya (profil yoksa oradan /profil-tamamla'ya) gönder.
  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [loading, user, router]);

  if (loading || user) return <FullScreenLoader />;

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-8">
        <p className="text-4xl font-black tracking-tight">BİLSEM Hazırlık</p>
        <p className="mt-1 text-lg text-ink-soft">Şekilleri çöz, örüntüleri yakala, her gün biraz ilerle.</p>
      </div>
      {children}
    </main>
  );
}
