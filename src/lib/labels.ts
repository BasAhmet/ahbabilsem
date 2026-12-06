import type { Attempt, Category, Exam } from "@/types";

export const MODE_LABEL: Record<Attempt["mode"], string> = {
  study: "Konu çalışması",
  exam: "Deneme",
  random: "Rastgele deneme",
  wrong: "Yanlış tekrarı",
};

export function attemptTitle(a: Attempt, cats: Category[], exams: Exam[]): string {
  const base = MODE_LABEL[a.mode];
  if (a.examId) return `${exams.find((e) => e.id === a.examId)?.title ?? base}`;
  const c = a.categoryId && cats.find((x) => x.id === a.categoryId);
  return c ? `${base}: ${c.name}` : base;
}

export const formatDate = (ms: number) =>
  new Date(ms).toLocaleDateString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
