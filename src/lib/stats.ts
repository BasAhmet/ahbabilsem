import type { Attempt } from "@/types";
import { todayStr } from "./streak";

export interface CatStat { correct: number; wrong: number; blank: number; total: number; pct: number }
export interface TrendPoint { no: number; pct: number; date: string; attemptId: string }

export interface Stats {
  attemptCount: number;
  total: number;
  correct: number;
  wrong: number;
  blank: number;
  pct: number;
  avgTimeSec: number;
  byCategory: Record<string, CatStat>;
  trend: TrendPoint[]; // yalnızca deneme (exam/random) çözümleri
  todayAnswered: number;
}

const pctOf = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

/** Tüm istatistikler, tek sorguyla gelen attempts listesinden hesaplanır. */
export function computeStats(attempts: Attempt[]): Stats {
  const byCategory: Record<string, CatStat> = {};
  let total = 0, correct = 0, wrong = 0, blank = 0, timeSum = 0, todayAnswered = 0;
  const today = todayStr();

  for (const a of attempts) {
    const isToday = a.finishedAt > 0 && todayStr(new Date(a.finishedAt)) === today;
    for (const r of a.answers) {
      const c = (byCategory[r.categoryId] ??= { correct: 0, wrong: 0, blank: 0, total: 0, pct: 0 });
      c.total++;
      total++;
      timeSum += r.timeSec || 0;
      if (r.selected === null) { c.blank++; blank++; }
      else if (r.correct) { c.correct++; correct++; if (isToday) todayAnswered++; }
      else { c.wrong++; wrong++; if (isToday) todayAnswered++; }
    }
  }
  for (const c of Object.values(byCategory)) c.pct = pctOf(c.correct, c.total);

  const trend = attempts
    .filter((a) => (a.mode === "exam" || a.mode === "random") && a.total > 0)
    .map((a, i) => ({
      no: i + 1,
      pct: pctOf(a.correct, a.total),
      date: new Date(a.finishedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }),
      attemptId: a.id,
    }));

  return {
    attemptCount: attempts.length,
    total, correct, wrong, blank,
    pct: pctOf(correct, total),
    avgTimeSec: total ? timeSum / total : 0,
    byCategory,
    trend,
    todayAnswered,
  };
}

/** En az 5 soru cevaplanmış ve başarısı %60'ın altında olan konular, en zayıftan başlayarak. */
export function weakCategories(stats: Stats, limit = 3) {
  return Object.entries(stats.byCategory)
    .filter(([, c]) => c.correct + c.wrong >= 5 && c.pct < 60)
    .sort((a, b) => a[1].pct - b[1].pct)
    .slice(0, limit)
    .map(([id, c]) => ({ id, ...c }));
}

export function motivation(stats: Stats, streak: number): string {
  if (stats.todayAnswered === 0) return "Bugün henüz çalışmadın. 5 soru bile iyi bir başlangıç.";
  if (streak >= 3) return `Bugün ${stats.todayAnswered} soru çözdün. ${streak} gündür düzenli çalışıyorsun.`;
  return `Bugün ${stats.todayAnswered} soru çözdün. Devam!`;
}
