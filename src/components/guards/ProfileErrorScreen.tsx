"use client";

import { useAuth } from "@/context/AuthProvider";
import { Button, Card } from "@/components/ui";

export function ProfileErrorScreen() {
  const { profileError, retryProfile, signOut } = useAuth();

  const detail =
    profileError === "permission-denied"
      ? "Firestore kuralları bu veritabanına yüklenmemiş olabilir."
      : profileError === "profile-timeout" || profileError === "unavailable"
      ? "Veritabanına ulaşılamadı. \"bilsem\" veritabanı oluşturulmamış olabilir ya da internet bağlantında sorun var."
      : "Beklenmeyen bir hata oluştu.";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <Card>
        <h1 className="mb-2 text-2xl font-extrabold">Profilin yüklenemedi</h1>
        <p className="mb-2 text-ink-soft">{detail}</p>
        <p className="mb-5 text-sm text-ink-faint">Hata kodu: {profileError}</p>
        <div className="space-y-3">
          <Button className="w-full" onClick={retryProfile}>Tekrar dene</Button>
          <Button variant="ghost" className="w-full" onClick={signOut}>Çıkış yap</Button>
        </div>
      </Card>
    </main>
  );
}
