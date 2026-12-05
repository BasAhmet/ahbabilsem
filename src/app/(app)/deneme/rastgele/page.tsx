"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getQuestions } from "@/lib/data";
import { shuffle } from "@/lib/utils";
import type { Question } from "@/types";
import AttemptSession from "@/components/question/AttemptSession";
import Spinner from "@/components/ui/Spinner";

function Inner() {
  const sp = useSearchParams();
  const k = sp.get("k") || "tumu";
  const n = Math.max(1, Number(sp.get("n")) || 10);
  const timed = sp.get("t") === "1";

  const [pool, setPool] = useState<Question[] | null>(null);
  const [run, setRun] = useState<{ id: number; qs: Question[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getQuestions()
      .then((qs) => setPool(qs.filter((q) => k === "tumu" || q.categoryId === k)))
      .catch(() => setError("Sorular yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, [k]);

  const start = useCallback(() => {
    if (pool) setRun({ id: Date.now(), qs: shuffle(pool).slice(0, n) });
  }, [pool, n]);

  useEffect(() => {
    if (pool && pool.length > 0 && !run) start();
  }, [pool, run, start]);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!pool) return <Spinner />;
  if (pool.length === 0) return <div className="card text-lg">Bu seçimde soru yok. <Link href="/deneme" className="font-bold text-brand underline">Geri dön</Link></div>;
  if (!run) return <Spinner />;

  return (
    <AttemptSession
      key={run.id}
      questions={run.qs}
      runMode="exam"
      attemptMode="random"
      timeLimitSec={timed ? Math.round(run.qs.length * 90) : undefined}
      categoryId={k === "tumu" ? undefined : k}
      backHref="/deneme"
      backLabel="Denemelere dön"
      onRetry={start}
    />
  );
}

export default function RastgeleDenemePage() {
  return <Suspense fallback={<Spinner />}><Inner /></Suspense>;
}
