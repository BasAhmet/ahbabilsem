"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { getFavoriteIds } from "@/lib/favorites";
import { getQuestions } from "@/lib/data";
import { shuffle } from "@/lib/utils";
import type { Question } from "@/types";
import AttemptSession from "@/components/question/AttemptSession";
import QuestionView from "@/components/question/QuestionView";
import Spinner from "@/components/ui/Spinner";

export default function FavorilerPage() {
  const { user } = useAuth();
  const [favs, setFavs] = useState<Question[] | null>(null);
  const [error, setError] = useState("");
  const [run, setRun] = useState<{ id: number; qs: Question[] } | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([getFavoriteIds(user.uid), getQuestions()])
      .then(([ids, qs]) => setFavs(qs.filter((q) => ids.has(q.id))))
      .catch(() => setError("Favoriler yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, [user]);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!favs) return <Spinner />;

  if (run) {
    return (
      <AttemptSession
        key={run.id}
        questions={run.qs}
        runMode="study"
        attemptMode="study"
        backHref="/favoriler"
        backLabel="Favorilere dön"
        onRetry={() => setRun({ id: Date.now(), qs: shuffle(favs) })}
      />
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Favori sorular</h1>
      {favs.length === 0 ? (
        <div className="card space-y-3 text-lg">
          <p>Henüz favori sorun yok. Soru ekranındaki yıldıza dokunarak sonra bakmak istediğin soruları buraya ekleyebilirsin.</p>
          <Link href="/calisma" className="btn btn-primary">Konu çalış</Link>
        </div>
      ) : (
        <>
          <div className="card space-y-3">
            <p className="text-lg"><strong>{favs.length}</strong> favori sorun var.</p>
            <button className="btn btn-primary" onClick={() => setRun({ id: Date.now(), qs: shuffle(favs) })}>Favorileri çöz</button>
          </div>
          <ul className="space-y-6">
            {favs.map((q) => (
              <li key={q.id}><QuestionView question={q} selected={null} reveal disabled /></li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
