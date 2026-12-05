import { addDoc, collection, Timestamp } from "firebase/firestore";
import { db } from "./firebase";
import { COL } from "./collections";
import type { AttemptMode, RunResult } from "@/types";

export interface SaveAttemptInput {
  uid: string;
  mode: AttemptMode;
  result: RunResult;
  categoryId?: string;
  examId?: string;
  timed?: boolean;
}

/** İstatistikler bu koleksiyondan tek sorguyla hesaplanır. */
export async function saveAttempt({ uid, mode, result, categoryId, examId, timed }: SaveAttemptInput) {
  const categoryBreakdown: Record<string, { correct: number; total: number }> = {};
  for (const a of result.answers) {
    const b = (categoryBreakdown[a.categoryId] ??= { correct: 0, total: 0 });
    b.total += 1;
    if (a.correct) b.correct += 1;
  }
  const data: Record<string, unknown> = {
    uid,
    mode,
    timed: !!timed,
    startedAt: Timestamp.fromMillis(result.startedAt),
    finishedAt: Timestamp.now(),
    durationSec: result.durationSec,
    answers: result.answers,
    correct: result.correct,
    wrong: result.wrong,
    blank: result.blank,
    total: result.answers.length,
    categoryBreakdown,
  };
  if (categoryId) data.categoryId = categoryId;
  if (examId) data.examId = examId;
  return addDoc(collection(db, COL.attempts), data);
}
