"use client";

import { useAuth } from "@/lib/auth-context";

export default function AnaSayfa() {
  const { profile } = useAuth();
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Merhaba {profile?.studentName}!</h1>
      <div className="card">
        <p className="text-lg">
          Giriş ve profil kapısı hazır. Konu bazlı çalışma, deneme sınavları ve Panelim sonraki aşamalarda eklenecek.
        </p>
      </div>
    </div>
  );
}
