"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { getMyAttempts } from "@/lib/attempts";
import { computeStats, motivation } from "@/lib/stats";

const items = [
  { href: "/calisma", title: "Konu bazlı çalışma", text: "Bir konu seç, soruları çöz, cevabı hemen gör." },
  { href: "/deneme", title: "Deneme sınavı", text: "Hazır denemeler veya rastgele deneme. İstersen süreli." },
  { href: "/yanlislarim", title: "Yanlışlarım", text: "Yanlış yaptığın soruları tekrar çöz." },
  { href: "/panelim", title: "Panelim", text: "Başarını, gelişimini ve rozetlerini gör." },
];

export default function AnaSayfa() {
  const { user, profile } = useAuth();
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    getMyAttempts(user.uid)
      .then((a) => setMessage(motivation(computeStats(a), profile?.streak ?? 0)))
      .catch(() => {});
  }, [user, profile?.streak]);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Merhaba {profile?.studentName}!</h1>
      {(message || (profile?.streak ?? 0) > 0) && (
        <div className="card space-y-1 text-lg font-bold">
          {(profile?.streak ?? 0) > 0 && <p>Seri: {profile?.streak} gün</p>}
          {message && <p className="font-semibold text-ink/80">{message}</p>}
        </div>
      )}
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
    </div>
  );
}
