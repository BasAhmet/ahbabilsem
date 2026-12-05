"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCategories, getQuestions } from "@/lib/data";
import type { Category } from "@/types";
import Spinner from "@/components/ui/Spinner";

export default function CalismaPage() {
  const [cats, setCats] = useState<Category[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getCategories(), getQuestions()])
      .then(([c, qs]) => {
        const n: Record<string, number> = {};
        qs.forEach((q) => (n[q.categoryId] = (n[q.categoryId] ?? 0) + 1));
        setCounts(n);
        setCats(c);
      })
      .catch(() => setError("Konular yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, []);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!cats) return <Spinner />;

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Konu seç</h1>
      {cats.length === 0 ? (
        <div className="card text-lg">Henüz konu eklenmemiş. Yönetici soru eklediğinde burada görünecek.</div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {cats.map((c) => {
            const n = counts[c.id] ?? 0;
            const body = (
              <>
                <span className="h-12 w-3 shrink-0 rounded-full" style={{ background: c.color }} aria-hidden />
                <span className="flex-1">
                  <span className="block text-xl font-extrabold">{c.name}</span>
                  <span className="text-base text-ink/70">{n > 0 ? `${n} soru` : "Henüz soru yok"}</span>
                </span>
              </>
            );
            return (
              <li key={c.id}>
                {n > 0 ? (
                  <Link href={`/calisma/${c.id}`} className="card flex items-center gap-4 transition active:scale-[0.98]">{body}</Link>
                ) : (
                  <div className="card flex items-center gap-4 opacity-60">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
