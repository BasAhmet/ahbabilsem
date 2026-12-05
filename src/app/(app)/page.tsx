"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

export default function AnaSayfa() {
  const { profile } = useAuth();
  const streak = profile?.streak ?? 0;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Merhaba {profile?.studentName}!</h1>
      {streak > 0 && (
        <p className="card text-lg font-bold">Üst üste {streak} gündür çalışıyorsun. Böyle devam!</p>
      )}
      <Link href="/calisma" className="card block transition active:scale-[0.98]">
        <span className="block text-2xl font-extrabold">Konu bazlı çalışma</span>
        <span className="text-lg text-ink/70">Bir konu seç, soruları çöz, cevabı hemen gör.</span>
      </Link>
      <p className="text-base text-ink/60">Deneme sınavları ve Panelim sonraki aşamalarda eklenecek.</p>
    </div>
  );
}
