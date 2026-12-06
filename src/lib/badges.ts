import type { Attempt } from "@/types";
import type { Stats } from "./stats";

export interface Badge { id: string; title: string; desc: string; earned: boolean }

/** Rozetler saklanmaz, her seferinde çözümlerden hesaplanır (ek okuma/yazma yok). */
export function computeBadges(stats: Stats, attempts: Attempt[], streak: number): Badge[] {
  const exams = attempts.filter((a) => a.mode === "exam" || a.mode === "random");
  return [
    { id: "ilk", title: "İlk adım", desc: "İlk çözümünü tamamladın.", earned: attempts.length >= 1 },
    { id: "50", title: "50 soru", desc: "Toplam 50 soru çözdün.", earned: stats.total >= 50 },
    { id: "200", title: "200 soru", desc: "Toplam 200 soru çözdün.", earned: stats.total >= 200 },
    { id: "seri3", title: "3 gün üst üste", desc: "3 gün arka arkaya çalıştın.", earned: streak >= 3 },
    { id: "seri7", title: "7 gün üst üste", desc: "Bir hafta boyunca her gün çalıştın.", earned: streak >= 7 },
    { id: "deneme", title: "İlk deneme", desc: "Bir deneme sınavı çözdün.", earned: exams.length >= 1 },
    { id: "yuksek", title: "Yüksek başarı", desc: "En az 10 soruluk bir denemede %80 veya üstü.", earned: exams.some((a) => a.total >= 10 && a.correct / a.total >= 0.8) },
    { id: "yanlis", title: "Yanlışları düzelten", desc: "Yanlışlarım bölümünde tekrar çalıştın.", earned: attempts.some((a) => a.mode === "wrong") },
  ];
}
