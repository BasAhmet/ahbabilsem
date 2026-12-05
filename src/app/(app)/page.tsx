"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth-context";

const items = [
  { href: "/calisma", title: "Konu bazlı çalışma", text: "Bir konu seç, soruları çöz, cevabı hemen gör." },
  { href: "/deneme", title: "Deneme sınavı", text: "Hazır denemeler veya rastgele deneme. İstersen süreli." },
  { href: "/yanlislarim", title: "Yanlışlarım", text: "Yanlış yaptığın soruları tekrar çöz." },
];

export default function AnaSayfa() {
  const { profile } = useAuth();
  const streak = profile?.streak ?? 0;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Merhaba {profile?.studentName}!</h1>
      {streak > 0 && <p className="card text-lg font-bold">Üst üste {streak} gündür çalışıyorsun. Böyle devam!</p>}
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="card block transition active:scale-[0.98]">
              <span className="block text-2xl font-extrabold">{i.title}</span>
              <span className="text-lg text-ink/70">{i.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-base text-ink/60">Panelim (istatistikler) bir sonraki aşamada eklenecek.</p>
    </div>
  );
}
