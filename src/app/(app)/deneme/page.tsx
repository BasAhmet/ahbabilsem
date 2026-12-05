"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getCategories, getExams, getQuestions, resolveExamQuestions } from "@/lib/data";
import type { Category, Exam, Question } from "@/types";
import Spinner from "@/components/ui/Spinner";

const COUNTS = [10, 20, 30, 40];

export default function DenemeListPage() {
  const router = useRouter();
  const [data, setData] = useState<{ exams: Exam[]; qs: Question[]; cats: Category[] } | null>(null);
  const [error, setError] = useState("");
  const [cat, setCat] = useState("tumu");
  const [count, setCount] = useState(10);
  const [timed, setTimed] = useState(false);

  useEffect(() => {
    Promise.all([getExams(), getQuestions(), getCategories()])
      .then(([exams, qs, cats]) => setData({ exams: exams.filter((e) => e.published), qs, cats }))
      .catch(() => setError("Denemeler yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, []);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!data) return <Spinner />;

  const pool = data.qs.filter((q) => cat === "tumu" || q.categoryId === cat).length;
  const countOptions = COUNTS.filter((n) => n <= pool);
  const n = Math.min(count, pool);
  const catsWithQuestions = data.cats.filter((c) => data.qs.some((q) => q.categoryId === c.id));

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-3xl font-extrabold">Deneme sınavları</h1>
        {data.exams.length === 0 ? (
          <div className="card text-lg">Henüz hazır deneme yok. Aşağıdan rastgele deneme oluşturabilirsin.</div>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {data.exams.map((e) => {
              const size = resolveExamQuestions(e, data.qs).length;
              return (
                <li key={e.id}>
                  <Link href={`/deneme/${e.id}`} className="card block transition active:scale-[0.98]">
                    <span className="block text-xl font-extrabold">{e.title}</span>
                    <span className="text-base text-ink/70">{size} soru{e.durationMin > 0 && `, ${e.durationMin} dakika`}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="card space-y-4">
        <h2 className="text-2xl font-extrabold">Rastgele deneme</h2>
        {pool === 0 ? (
          <p className="text-lg">Önce soru eklenmesi gerekiyor.</p>
        ) : (
          <>
            <div>
              <label className="label" htmlFor="cat">Konu</label>
              <select id="cat" className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
                <option value="tumu">Tüm konular</option>
                {catsWithQuestions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="count">Soru sayısı</label>
              <select id="count" className="input" value={n} onChange={(e) => setCount(Number(e.target.value))}>
                {countOptions.map((c) => <option key={c} value={c}>{c} soru</option>)}
                {!countOptions.includes(pool) && pool < 40 && <option value={pool}>{pool} soru (hepsi)</option>}
              </select>
            </div>
            <div>
              <p className="label">Süre</p>
              <div className="flex gap-2" role="group" aria-label="Süre modu">
                {[false, true].map((v) => (
                  <button
                    key={String(v)}
                    onClick={() => setTimed(v)}
                    aria-pressed={timed === v}
                    className={`min-h-[3rem] flex-1 rounded-xl2 px-4 text-lg font-bold ring-2 ${timed === v ? "bg-brand text-white ring-brand" : "bg-white ring-brand/15"}`}
                  >
                    {v ? `Zamanlı (${Math.ceil((n * 90) / 60)} dk)` : "Zamansız"}
                  </button>
                ))}
              </div>
              {timed && <p className="mt-1 text-base text-ink/70">Soru başına 1,5 dakika verilir.</p>}
            </div>
            <button className="btn btn-primary" onClick={() => router.push(`/deneme/rastgele?k=${cat}&n=${n}&t=${timed ? 1 : 0}`)}>
              Denemeyi başlat
            </button>
          </>
        )}
      </section>
    </div>
  );
}
