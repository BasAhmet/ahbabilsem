"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { getMyAttempts, wrongQuestionIds } from "@/lib/attempts";
import { getQuestions } from "@/lib/data";
import { shuffle } from "@/lib/utils";
import type { Question } from "@/types";
import AttemptSession from "@/components/question/AttemptSession";
import Spinner from "@/components/ui/Spinner";

export default function YanlislarimPage() {
  const { user } = useAuth();
  const [wrong, setWrong] = useState<Question[] | null>(null);
  const [error, setError] = useState("");
  const [run, setRun] = useState<{ id: number; qs: Question[] } | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([getMyAttempts(user.uid), getQuestions()])
      .then(([attempts, qs]) => {
        const ids = new Set(wrongQuestionIds(attempts));
        setWrong(qs.filter((q) => ids.has(q.id))); // silinen/pasif sorular zaten qs içinde yok
      })
      .catch(() => setError("Yanlışların yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, [user]);

  function start() {
    if (wrong) setRun({ id: Date.now(), qs: shuffle(wrong) });
  }

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!wrong) return <Spinner />;

  if (run) {
    return (
      <AttemptSession
        key={run.id}
        questions={run.qs}
        runMode="study"
        attemptMode="wrong"
        backHref="/"
        backLabel="Ana sayfa"
        onRetry={() => { setWrong(null); setRun(null); if (user) getMyAttempts(user.uid).then(async (a) => { const qs = await getQuestions(); const ids = new Set(wrongQuestionIds(a)); setWrong(qs.filter((q) => ids.has(q.id))); }); }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Yanlışlarım</h1>
      {wrong.length === 0 ? (
        <div className="card space-y-3 text-lg">
          <p>Şu an tekrar edecek yanlış sorun yok. Konu çalışması veya deneme çözdükçe yanlışların burada toplanır.</p>
          <Link href="/calisma" className="btn btn-primary">Konu çalış</Link>
        </div>
      ) : (
        <div className="card space-y-4">
          <p className="text-lg">Son cevabın yanlış olan <strong>{wrong.length}</strong> soru seni bekliyor. Doğru yaptıkça listeden çıkarlar.</p>
          <button className="btn btn-primary" onClick={start}>Başla</button>
        </div>
      )}
    </div>
  );
}
