import { addDoc, collection, getDocs, limit, orderBy, query, Timestamp, where, type DocumentData } from "firebase/firestore";
import { db } from "./firebase";
import { COL, PREFIX } from "./collections";
import type { Attempt, AttemptMode, RunResult } from "@/types";

/**
 * Kullanıcının çözümleri tek sorguyla (where uid ==, composite index gerekmez) çekilir,
 * oturum boyunca önbellekte tutulur. Yeni kayıt önbelleğe yerel olarak eklenir (ekstra okuma yok).
 */
const KEY = `${PREFIX}cache_attempts`;
let cache: { uid: string; list: Attempt[] } | null = null;

function persist() {
  try {
    if (cache) sessionStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
}

function mapAttempt(id: string, d: DocumentData): Attempt {
  return {
    id,
    mode: d.mode ?? "study",
    timed: !!d.timed,
    examId: d.examId || undefined,
    categoryId: d.categoryId || undefined,
    startedAt: d.startedAt?.toMillis?.() ?? 0,
    finishedAt: d.finishedAt?.toMillis?.() ?? 0,
    durationSec: d.durationSec ?? 0,
    answers: Array.isArray(d.answers) ? d.answers : [],
    correct: d.correct ?? 0,
    wrong: d.wrong ?? 0,
    blank: d.blank ?? 0,
    total: d.total ?? 0,
    categoryBreakdown: d.categoryBreakdown ?? {},
  };
}

/** Eskiden yeniye sıralı döner. */
export async function getMyAttempts(uid: string, force = false): Promise<Attempt[]> {
  if (!force) {
    if (cache?.uid === uid) return cache.list;
    try {
      const raw = sessionStorage.getItem(KEY);
      const ss = raw ? (JSON.parse(raw) as { uid: string; list: Attempt[] }) : null;
      if (ss?.uid === uid) return (cache = ss).list;
    } catch {}
  }
  const snap = await getDocs(query(collection(db, COL.attempts), where("uid", "==", uid)));
  const list = snap.docs.map((d) => mapAttempt(d.id, d.data())).sort((a, b) => a.finishedAt - b.finishedAt);
  cache = { uid, list };
  persist();
  return list;
}

/** Her soru için son cevabı yanlış olan soruların kimlikleri (boş bırakmak durumu değiştirmez). */
export function wrongQuestionIds(attempts: Attempt[]): string[] {
  const last = new Map<string, boolean>();
  for (const a of attempts) for (const r of a.answers) if (r.selected !== null) last.set(r.questionId, r.correct);
  return [...last.entries()].filter(([, ok]) => !ok).map(([id]) => id);
}

export interface SaveAttemptInput {
  uid: string;
  mode: AttemptMode;
  result: RunResult;
  categoryId?: string;
  examId?: string;
  timed?: boolean;
}

export async function saveAttempt({ uid, mode, result, categoryId, examId, timed }: SaveAttemptInput) {
  const categoryBreakdown: Record<string, { correct: number; total: number }> = {};
  for (const a of result.answers) {
    const b = (categoryBreakdown[a.categoryId] ??= { correct: 0, total: 0 });
    b.total += 1;
    if (a.correct) b.correct += 1;
  }
  const finishedAt = Timestamp.now();
  const data: Record<string, unknown> = {
    uid,
    mode,
    timed: !!timed,
    startedAt: Timestamp.fromMillis(result.startedAt),
    finishedAt,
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
  const ref = await addDoc(collection(db, COL.attempts), data);

  if (cache?.uid === uid) {
    cache.list.push(
      mapAttempt(ref.id, { ...data, startedAt: Timestamp.fromMillis(result.startedAt), finishedAt })
    );
    persist();
  }
  return ref;
}

/** ADMIN: tek bir kullanıcının çözümleri (önbelleksiz, isteğe bağlı çağrılır). */
export async function fetchAttemptsForUser(uid: string): Promise<Attempt[]> {
  const snap = await getDocs(query(collection(db, COL.attempts), where("uid", "==", uid)));
  return snap.docs.map((d) => mapAttempt(d.id, d.data())).sort((a, b) => a.finishedAt - b.finishedAt);
}

/** ADMIN: tüm kullanıcıların en son N çözümü. Tek alan sıralaması: composite index gerekmez. N okuma harcar. */
export async function fetchRecentAttempts(n: number): Promise<(Attempt & { uid: string })[]> {
  const snap = await getDocs(query(collection(db, COL.attempts), orderBy("finishedAt", "desc"), limit(n)));
  return snap.docs.map((d) => ({ ...mapAttempt(d.id, d.data()), uid: d.data().uid as string }));
}
