"use client";

import { useCallback, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { saveAttempt } from "@/lib/attempts";
import { touchStreak } from "@/lib/streak";
import type { AttemptMode, Question, RunResult } from "@/types";
import QuestionRunner from "./QuestionRunner";
import ResultSummary from "./ResultSummary";

interface Props {
  questions: Question[];
  runMode: "study" | "exam";
  attemptMode: AttemptMode;
  timeLimitSec?: number;
  examId?: string;
  categoryId?: string;
  backHref: string;
  backLabel: string;
  onRetry?: () => void;
}

/** Çözüm + sonuç + kayıt akışı. Üst sayfa key ile yeniden başlatır. */
export default function AttemptSession({ questions, runMode, attemptMode, timeLimitSec, examId, categoryId, backHref, backLabel, onRetry }: Props) {
  const { user, profile, refreshProfile } = useAuth();
  const [result, setResult] = useState<RunResult | null>(null);
  const [saveError, setSaveError] = useState("");

  const finish = useCallback(
    async (r: RunResult) => {
      setResult(r);
      if (!user || !profile) return;
      try {
        await saveAttempt({ uid: user.uid, mode: attemptMode, result: r, categoryId, examId, timed: !!timeLimitSec });
        await touchStreak(user.uid, profile);
        await refreshProfile();
      } catch {
        setSaveError("Sonuç kaydedilemedi, bu yüzden istatistiklerine eklenmeyecek.");
      }
    },
    [user, profile, attemptMode, categoryId, examId, timeLimitSec, refreshProfile]
  );

  if (result) {
    return <ResultSummary result={result} questions={questions} onRetry={onRetry} backHref={backHref} backLabel={backLabel} saveError={saveError} />;
  }
  return <QuestionRunner questions={questions} mode={runMode} timeLimitSec={timeLimitSec} onFinish={finish} />;
}
