"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getCategories, getQuestions } from "@/lib/data";
import { saveAttempt } from "@/lib/attempts";
import { touchStreak } from "@/lib/streak";
import { shuffle } from "@/lib/utils";
import { DIFFICULTY_LABEL, type Category, type Difficulty, type Question, type RunResult } from "@/types";
import QuestionRunner from "@/components/question/QuestionRunner";
import ResultSummary from "@/components/question/ResultSummary";
import Spinner from "@/components/ui/Spinner";

type Filter = "tumu" | Difficulty;

export default function KonuCalismaPage() {
  const { kategori } = useParams<{ kategori: string }>();
  const { user, profile, refreshProfile } = useAuth();

  const [cat, setCat] = useState<Category | null>(null);
  const [all, setAll] = useState<Question[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<Filter>("tumu");
  const [phase, setPhase] = useState<"intro" | "run" | "done">("intro");
  const [run, setRun] = useState<{ id: number; questions: Question[] } | null>(null);
  const [result, setResult] = useState<RunResult | null>(null);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    Promise.all([getCategories(), getQuestions()])
      .then(([cats, qs]) => {
        setCat(cats.find((c) => c.id === kategori) ?? null);
        setAll(qs.filter((q) => q.categoryId === kategori));
      })
      .catch(() => setError("Sorular yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, [kategori]);

  const pool = (all ?? []).filter((q) => filter === "tumu" || q.difficulty === filter);

  function start() {
    setSaveError("");
    setRun({ id: Date.now(), questions: shuffle(pool) });
    setPhase("run");
  }

  const finish = useCallback(
    async (r: RunResult) => {
      setResult(r);
      setPhase("done");
      if (!user || !profile) return;
      try {
        await saveAttempt({ uid: user.uid, mode: "study", result: r, categoryId: kategori });
        await touchStreak(user.uid, profile);
        await refreshProfile();
      } catch {
        setSaveError("Sonuç kaydedilemedi, bu yüzden istatistiklerine eklenmeyecek.");
      }
    },
    [user, profile, kategori, refreshProfile]
  );

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!all) return <Spinner />;
  if (!cat) return <div className="card text-lg">Bu konu bulunamadı. <Link href="/calisma" className="font-bold text-brand underline">Konulara dön</Link></div>;

  if (phase === "run" && run) {
    return <QuestionRunner key={run.id} questions={run.questions} mode="study" onFinish={finish} />;
  }

  if (phase === "done" && result && run) {
    return (
      <ResultSummary
        result={result}
        questions={run.questions}
        onRetry={start}
        backHref="/calisma"
        backLabel="Konulara dön"
        saveError={saveError}
      />
    );
  }

  const filters: { key: Filter; label: string }[] = [
    { key: "tumu", label: "Tümü" },
    ...(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => ({ key: d as Filter, label: DIFFICULTY_LABEL[d] })),
  ];

  return (
    <div className="space-y-5">
      <Link href="/calisma" className="font-bold text-brand underline">Konulara dön</Link>
      <h1 className="text-3xl font-extrabold">{cat.name}</h1>
      <div className="card space-y-4">
        <p className="text-lg">Her sorudan sonra doğru cevabı ve açıklamayı görürsün. Süre sınırı yok.</p>
        <div>
          <p className="label">Zorluk</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Zorluk filtresi">
            {filters.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                aria-pressed={filter === f.key}
                className={`min-h-[3rem] rounded-xl2 px-5 text-lg font-bold ring-2 ${
                  filter === f.key ? "bg-brand text-white ring-brand" : "bg-white ring-brand/15"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <p className="text-lg font-bold">{pool.length} soru</p>
        <button className="btn btn-primary" disabled={pool.length === 0} onClick={start}>
          {pool.length === 0 ? "Bu zorlukta soru yok" : "Başla"}
        </button>
      </div>
    </div>
  );
}
