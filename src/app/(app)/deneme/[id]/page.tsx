"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getExams, getQuestions, resolveExamQuestions } from "@/lib/data";
import type { Exam, Question } from "@/types";
import AttemptSession from "@/components/question/AttemptSession";
import Spinner from "@/components/ui/Spinner";

export default function DenemePage() {
  const { id } = useParams<{ id: string }>();
  const [exam, setExam] = useState<Exam | null | undefined>(undefined);
  const [all, setAll] = useState<Question[]>([]);
  const [error, setError] = useState("");
  const [timed, setTimed] = useState(true);
  const [run, setRun] = useState<{ id: number; qs: Question[]; timed: boolean } | null>(null);

  useEffect(() => {
    Promise.all([getExams(), getQuestions()])
      .then(([exams, qs]) => {
        const e = exams.find((x) => x.id === id && x.published) ?? null;
        setExam(e);
        setAll(qs);
        if (e && e.durationMin <= 0) setTimed(false);
      })
      .catch(() => setError("Deneme yüklenemedi. Bağlantını kontrol edip sayfayı yenile."));
  }, [id]);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (exam === undefined) return <Spinner />;
  if (!exam) return <div className="card text-lg">Bu deneme bulunamadı. <Link href="/deneme" className="font-bold text-brand underline">Denemelere dön</Link></div>;

  if (run) {
    return (
      <AttemptSession
        key={run.id}
        questions={run.qs}
        runMode="exam"
        attemptMode="exam"
        examId={exam.id}
        timeLimitSec={run.timed ? exam.durationMin * 60 : undefined}
        backHref="/deneme"
        backLabel="Denemelere dön"
        onRetry={() => setRun(null)}
      />
    );
  }

  const size = resolveExamQuestions(exam, all).length;
  const canTime = exam.durationMin > 0;

  return (
    <div className="space-y-5">
      <Link href="/deneme" className="font-bold text-brand underline">Denemelere dön</Link>
      <h1 className="text-3xl font-extrabold">{exam.title}</h1>
      <div className="card space-y-4">
        <p className="text-lg">{size} soru. Cevapların sınav bitince gösterilir, bitirmeden önce cevapları değiştirebilirsin.</p>
        {canTime && (
          <div>
            <p className="label">Süre</p>
            <div className="flex gap-2" role="group" aria-label="Süre modu">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  onClick={() => setTimed(v)}
                  aria-pressed={timed === v}
                  className={`min-h-[3rem] flex-1 rounded-xl2 px-4 text-lg font-bold ring-2 ${timed === v ? "bg-brand text-white ring-brand" : "bg-white ring-brand/15"}`}
                >
                  {v ? `Zamanlı (${exam.durationMin} dk)` : "Zamansız"}
                </button>
              ))}
            </div>
          </div>
        )}
        <button
          className="btn btn-primary"
          disabled={size === 0}
          onClick={() => setRun({ id: Date.now(), qs: resolveExamQuestions(exam, all), timed: canTime && timed })}
        >
          {size === 0 ? "Bu denemede soru yok" : "Başla"}
        </button>
      </div>
    </div>
  );
}
