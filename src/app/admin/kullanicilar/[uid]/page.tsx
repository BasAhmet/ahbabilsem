"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { fetchAttemptsForUser } from "@/lib/attempts";
import { getCategories, getExams } from "@/lib/data";
import { fetchProfile } from "@/lib/profile";
import { computeStats } from "@/lib/stats";
import { attemptTitle, formatDate } from "@/lib/labels";
import type { Attempt, Category, Exam, UserProfile } from "@/types";
import Spinner from "@/components/ui/Spinner";

export default function KullaniciDetayPage() {
  const { uid } = useParams<{ uid: string }>();
  const [d, setD] = useState<{ profile: UserProfile | null; attempts: Attempt[]; cats: Category[]; exams: Exam[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([fetchProfile(uid), fetchAttemptsForUser(uid), getCategories(), getExams()])
      .then(([profile, attempts, cats, exams]) => setD({ profile, attempts, cats, exams }))
      .catch(() => setError("Kullanıcı verisi yüklenemedi."));
  }, [uid]);

  const stats = useMemo(() => (d ? computeStats(d.attempts) : null), [d]);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!d || !stats) return <Spinner />;
  if (!d.profile) return <div className="card text-lg">Profil bulunamadı. <Link href="/admin/kullanicilar" className="font-bold text-brand underline">Listeye dön</Link></div>;

  const catName = (id: string) => d.cats.find((c) => c.id === id)?.name ?? "Silinmiş konu";
  const cards = [
    { label: "Çözüm sayısı", value: stats.attemptCount },
    { label: "Çözülen soru", value: stats.total },
    { label: "Başarı", value: `%${stats.pct}` },
    { label: "Doğru / Yanlış / Boş", value: `${stats.correct} / ${stats.wrong} / ${stats.blank}` },
    { label: "Soru başına süre", value: `${Math.round(stats.avgTimeSec)} sn` },
    { label: "Seri", value: `${d.profile.streak} gün` },
  ];

  return (
    <div className="space-y-6">
      <Link href="/admin/kullanicilar" className="font-bold text-brand underline">Kullanıcılara dön</Link>
      <div>
        <h1 className="text-3xl font-extrabold">{d.profile.studentName}</h1>
        <p className="text-base text-ink/70">{d.profile.grade}, {d.profile.role === "admin" ? "yönetici, " : ""}kimlik: {uid}</p>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Özet">
        {cards.map((c) => (
          <div key={c.label} className="card text-center">
            <p className="text-2xl font-extrabold text-brand">{c.value}</p>
            <p className="text-base font-bold text-ink/70">{c.label}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">Konu bazlı başarı</h2>
        {Object.keys(stats.byCategory).length === 0 ? (
          <div className="card text-lg">Henüz çözüm yok.</div>
        ) : (
          <ul className="card divide-y divide-brand/10">
            {Object.entries(stats.byCategory).sort((a, b) => a[1].pct - b[1].pct).map(([id, c]) => (
              <li key={id} className="flex justify-between py-2 text-lg"><span>{catName(id)}</span><span className="font-bold">%{c.pct} ({c.total} soru)</span></li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">Son çözümler</h2>
        <ul className="space-y-2">
          {[...d.attempts].reverse().slice(0, 10).map((a) => (
            <li key={a.id} className="card flex items-center justify-between gap-3">
              <span>
                <span className="block text-lg font-extrabold">{attemptTitle(a, d.cats, d.exams)}</span>
                <span className="text-base text-ink/70">{formatDate(a.finishedAt)}</span>
              </span>
              <span className="text-lg font-extrabold text-brand">{a.correct}/{a.total}</span>
            </li>
          ))}
          {d.attempts.length === 0 && <li className="card text-lg">Henüz çözüm yok.</li>}
        </ul>
      </section>
    </div>
  );
}
