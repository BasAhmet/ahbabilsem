"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { getMyAttempts } from "@/lib/attempts";
import { getCategories, getExams } from "@/lib/data";
import { computeStats, weakCategories } from "@/lib/stats";
import { computeBadges } from "@/lib/badges";
import { attemptTitle, formatDate } from "@/lib/labels";
import { formatTime } from "@/lib/utils";
import type { Attempt, Category, Exam } from "@/types";
import CategoryChart from "@/components/charts/CategoryChart";
import TrendChart from "@/components/charts/TrendChart";
import Spinner from "@/components/ui/Spinner";

export default function PanelimPage() {
  const { user, profile } = useAuth();
  const [data, setData] = useState<{ attempts: Attempt[]; cats: Category[]; exams: Exam[] } | null>(null);
  const [error, setError] = useState("");
  const [shown, setShown] = useState(10);

  useEffect(() => {
    if (!user) return;
    Promise.all([getMyAttempts(user.uid), getCategories(), getExams()])
      .then(([attempts, cats, exams]) => setData({ attempts, cats, exams }))
      .catch(() => setError("İstatistikler yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, [user]);

  const stats = useMemo(() => (data ? computeStats(data.attempts) : null), [data]);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!data || !stats) return <Spinner />;

  if (stats.attemptCount === 0) {
    return (
      <div className="space-y-5">
        <h1 className="text-3xl font-extrabold">Panelim</h1>
        <div className="card space-y-3 text-lg">
          <p>Henüz çözüm yok. İlk çalışmandan sonra istatistiklerin burada görünecek.</p>
          <Link href="/calisma" className="btn btn-primary">Konu çalış</Link>
        </div>
      </div>
    );
  }

  const catName = (id: string) => data.cats.find((c) => c.id === id)?.name ?? "Silinmiş konu";
  const catData = Object.entries(stats.byCategory).map(([id, c]) => ({ name: catName(id), pct: c.pct, total: c.total }));
  const weak = weakCategories(stats);
  const badges = computeBadges(stats, data.attempts, profile?.streak ?? 0);
  const history = [...data.attempts].reverse();

  const cards = [
    { label: "Çözülen soru", value: stats.total },
    { label: "Başarı", value: `%${stats.pct}` },
    { label: "Doğru", value: stats.correct, tone: "text-ok" },
    { label: "Yanlış", value: stats.wrong, tone: "text-bad" },
    { label: "Boş", value: stats.blank },
    { label: "Soru başına süre", value: `${Math.round(stats.avgTimeSec)} sn` },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">Panelim</h1>

      <section aria-label="Özet" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="card text-center">
            <p className={`text-3xl font-extrabold ${c.tone ?? "text-brand"}`}>{c.value}</p>
            <p className="text-base font-bold text-ink/70">{c.label}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">Çalışman gereken konular</h2>
        {weak.length === 0 ? (
          <div className="card text-lg">
            {Object.values(stats.byCategory).some((c) => c.correct + c.wrong >= 5)
              ? "Cevaplayıp yeterli veri biriken tüm konularda başarın %60 ve üzerinde. Böyle devam!"
              : "Öneri verebilmek için bir konuda en az 5 soru cevaplamış olman gerekiyor."}
          </div>
        ) : (
          <ul className="space-y-3">
            {weak.map((w) => (
              <li key={w.id} className="card flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg"><strong>{catName(w.id)}</strong> konusunda başarın %{w.pct}. Bu konuda daha çok çalış.</p>
                <Link href={`/calisma/${w.id}`} className="btn btn-sun !min-h-[3rem]">Çalış</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">Konu bazlı başarı</h2>
        <div className="card space-y-4">
          <CategoryChart data={catData} />
          <ul className="divide-y divide-brand/10">
            {catData.map((c) => (
              <li key={c.name} className="flex justify-between py-2 text-lg"><span>{c.name}</span><span className="font-bold">%{c.pct} ({c.total} soru)</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">Denemelerde gelişimin</h2>
        <div className="card">
          {stats.trend.length < 2 ? (
            <p className="text-lg">Gelişim grafiği için en az 2 deneme çözmen gerekiyor. {stats.trend.length === 0 && <Link href="/deneme" className="font-bold text-brand underline">Deneme çöz</Link>}</p>
          ) : (
            <TrendChart data={stats.trend} />
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">Rozetlerin</h2>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {badges.map((b) => (
            <li key={b.id} className={`card text-center ${b.earned ? "ring-sun" : "opacity-50"}`}>
              <span className={`mx-auto mb-2 grid h-12 w-12 place-items-center rounded-full text-xl font-extrabold ${b.earned ? "bg-sun text-ink" : "bg-brand-soft text-brand"}`} aria-hidden>
                {b.earned ? "✓" : "·"}
              </span>
              <p className="font-extrabold">{b.title}</p>
              <p className="text-sm text-ink/70">{b.desc}</p>
              <span className="sr-only">{b.earned ? "Kazanıldı" : "Henüz kazanılmadı"}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-extrabold">Geçmiş çözümlerin</h2>
        <ul className="space-y-3">
          {history.slice(0, shown).map((a) => (
            <li key={a.id}>
              <Link href={`/panelim/${a.id}`} className="card flex items-center justify-between gap-3 transition active:scale-[0.98]">
                <span>
                  <span className="block text-lg font-extrabold">{attemptTitle(a, data.cats, data.exams)}</span>
                  <span className="text-base text-ink/70">{formatDate(a.finishedAt)}, {formatTime(a.durationSec)}</span>
                </span>
                <span className="text-right text-lg font-extrabold text-brand">{a.correct}/{a.total}</span>
              </Link>
            </li>
          ))}
        </ul>
        {history.length > shown && <button className="btn btn-ghost" onClick={() => setShown((s) => s + 10)}>Daha fazla göster</button>}
      </section>
    </div>
  );
}
