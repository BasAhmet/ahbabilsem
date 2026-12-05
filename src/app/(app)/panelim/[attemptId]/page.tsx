"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { getMyAttempts } from "@/lib/attempts";
import { getCategories, getExams, getQuestions } from "@/lib/data";
import { attemptTitle, formatDate } from "@/lib/labels";
import type { Attempt, Question } from "@/types";
import ResultSummary from "@/components/question/ResultSummary";
import Spinner from "@/components/ui/Spinner";

export default function CozumDetayPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const { user } = useAuth();
  const [state, setState] = useState<{ attempt: Attempt | null; qs: Question[]; title: string } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    (async () => {
      let list = await getMyAttempts(user.uid);
      let attempt = list.find((a) => a.id === attemptId) ?? null;
      if (!attempt) {
        list = await getMyAttempts(user.uid, true); // başka cihazdan eklenmiş olabilir
        attempt = list.find((a) => a.id === attemptId) ?? null;
      }
      const [qs, cats, exams] = await Promise.all([getQuestions(), getCategories(), getExams()]);
      setState({ attempt, qs, title: attempt ? attemptTitle(attempt, cats, exams) : "" });
    })().catch(() => setError("Çözüm yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, [user, attemptId]);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!state) return <Spinner />;
  const { attempt, qs, title } = state;
  if (!attempt) return <div className="card text-lg">Bu çözüm bulunamadı. <Link href="/panelim" className="font-bold text-brand underline">Panelime dön</Link></div>;

  return (
    <div className="space-y-4">
      <Link href="/panelim" className="font-bold text-brand underline">Panelime dön</Link>
      <div>
        <h1 className="text-3xl font-extrabold">{title}</h1>
        <p className="text-base text-ink/70">{formatDate(attempt.finishedAt)}</p>
      </div>
      <ResultSummary
        result={{ answers: attempt.answers, correct: attempt.correct, wrong: attempt.wrong, blank: attempt.blank, durationSec: attempt.durationSec, startedAt: attempt.startedAt }}
        questions={qs}
        backHref="/panelim"
        backLabel="Panelime dön"
      />
    </div>
  );
}
