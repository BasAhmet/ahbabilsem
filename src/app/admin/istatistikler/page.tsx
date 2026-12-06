"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchRecentAttempts } from "@/lib/attempts";
import { getAllQuestions, getCategories } from "@/lib/data";
import { DIFFICULTY_LABEL, type Category, type Question } from "@/types";
import { OPTION_LETTERS } from "@/lib/utils";
import QuestionPreview from "@/components/admin/QuestionPreview";
import Spinner from "@/components/ui/Spinner";

interface Row {
  q: Question;
  answered: number;
  wrong: number;
  rate: number;
  topWrong: number; // en çok seçilen yanlış şık
  topWrongShare: number;
  correctShare: number;
  suspect: boolean;
}

interface Result { rows: Row[]; attempts: number; users: number; answers: number; pct: number }

export default function IstatistiklerPage() {
  const [qs, setQs] = useState<Question[] | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const [n, setN] = useState(300);
  const [minAnswered, setMinAnswered] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [res, setRes] = useState<Result | null>(null);

  useEffect(() => {
    Promise.all([getAllQuestions(), getCategories()]).then(([q, c]) => { setQs(q); setCats(c); }).catch(() => setError("Veriler yüklenemedi."));
  }, []);

  async function calc() {
    if (!qs) return;
    setBusy(true);
    setError("");
    try {
      const attempts = await fetchRecentAttempts(n);
      const byId = new Map(qs.map((q) => [q.id, q]));
      const agg = new Map<string, { answered: number; correct: number; picks: number[] }>();
      let total = 0, correct = 0;
      for (const a of attempts) {
        for (const r of a.answers) {
          if (r.selected === null || !byId.has(r.questionId)) continue;
          const e = agg.get(r.questionId) ?? { answered: 0, correct: 0, picks: [0, 0, 0, 0, 0] };
          e.answered++;
          total++;
          if (r.correct) { e.correct++; correct++; }
          if (r.selected >= 0 && r.selected < 5) e.picks[r.selected]++;
          agg.set(r.questionId, e);
        }
      }
      const rows: Row[] = [];
      for (const [id, e] of agg) {
        const q = byId.get(id)!;
        const wrong = e.answered - e.correct;
        let top = -1;
        e.picks.forEach((c, i) => { if (i !== q.correctIndex && (top < 0 || c > e.picks[top])) top = i; });
        const topShare = top >= 0 ? e.picks[top] / e.answered : 0;
        const corrShare = e.correct / e.answered;
        rows.push({ q, answered: e.answered, wrong, rate: wrong / e.answered, topWrong: top, topWrongShare: topShare, correctShare: corrShare, suspect: e.answered >= 5 && topShare >= 0.5 && topShare > corrShare });
      }
      rows.sort((a, b) => b.rate - a.rate || b.answered - a.answered);
      setRes({ rows, attempts: attempts.length, users: new Set(attempts.map((a) => a.uid)).size, answers: total, pct: total ? Math.round((correct / total) * 100) : 0 });
    } catch {
      setError("İstatistikler hesaplanamadı. Yetkini ve bağlantını kontrol et.");
    } finally {
      setBusy(false);
    }
  }

  if (!qs) return error ? <p role="alert" className="error-box">{error}</p> : <Spinner />;
  const catName = (id: string) => cats.find((c) => c.id === id)?.name ?? "Silinmiş konu";
  const shown = res?.rows.filter((r) => r.answered >= minAnswered).slice(0, 20) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold">Genel istatistikler</h1>

      <section className="card space-y-4">
        <p className="text-lg">En çok yanlış yapılan sorular, tüm öğrencilerin son çözümlerinden hesaplanır. Çok kişi aynı yanlış şıkkı seçiyorsa cevap anahtarı hatalı olabilir.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="n">Son kaç çözüm okunsun?</label>
            <select id="n" className="input" value={n} onChange={(e) => setN(Number(e.target.value))}>
              {[100, 300, 500].map((v) => <option key={v} value={v}>{v} çözüm</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="m">En az kaç cevap?</label>
            <select id="m" className="input" value={minAnswered} onChange={(e) => setMinAnswered(Number(e.target.value))}>
              {[3, 5, 10].map((v) => <option key={v} value={v}>{v} cevap</option>)}
            </select>
          </div>
        </div>
        <p className="text-sm text-ink/70">Bu işlem en fazla {n} Firestore okuması harcar (diğer uygulamayla ortak günlük kota). Bu yüzden yalnızca düğmeye basınca çalışır.</p>
        {error && <p role="alert" className="error-box">{error}</p>}
        <button className="btn btn-primary" onClick={calc} disabled={busy}>{busy ? "Hesaplanıyor…" : res ? "Yeniden hesapla" : "Hesapla"}</button>
      </section>

      {res && (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Örneklem özeti">
            {[["Çözüm", res.attempts], ["Öğrenci", res.users], ["Cevap", res.answers], ["Genel başarı", `%${res.pct}`]].map(([l, v]) => (
              <div key={l as string} className="card text-center"><p className="text-2xl font-extrabold text-brand">{v}</p><p className="text-base font-bold text-ink/70">{l}</p></div>
            ))}
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-extrabold">En çok yanlış yapılan sorular</h2>
            {shown.length === 0 ? (
              <div className="card text-lg">Seçilen en az cevap sayısına ulaşan soru yok.</div>
            ) : (
              <ul className="space-y-3">
                {shown.map((r) => (
                  <li key={r.q.id} className={`card space-y-2 ${r.suspect ? "ring-2 ring-bad" : ""}`}>
                    <QuestionPreview q={r.q} />
                    <p className="text-base">
                      <strong className="text-bad">%{Math.round(r.rate * 100)} yanlış</strong> ({r.wrong}/{r.answered} cevap), {catName(r.q.categoryId)}, {DIFFICULTY_LABEL[r.q.difficulty]}
                    </p>
                    <p className="text-base text-ink/80">
                      Kayıtlı doğru cevap: <strong>{OPTION_LETTERS[r.q.correctIndex]}</strong>
                      {r.topWrong >= 0 && r.topWrongShare > 0 && <> | En çok seçilen yanlış: <strong>{OPTION_LETTERS[r.topWrong]}</strong> (%{Math.round(r.topWrongShare * 100)})</>}
                    </p>
                    {r.suspect && <p role="note" className="error-box">Cevap anahtarı hatalı olabilir: {OPTION_LETTERS[r.topWrong]} şıkkı doğrudan çok daha fazla seçilmiş. Soruyu kontrol et.</p>}
                    <Link href={`/admin/sorular/${r.q.id}`} className="btn btn-ghost !min-h-[2.75rem] !px-4 !text-base">Soruyu aç</Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
