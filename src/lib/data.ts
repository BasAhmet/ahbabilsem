import { collection, getDocs, type DocumentData } from "firebase/firestore";
import { db } from "./firebase";
import { COL, PREFIX } from "./collections";
import type { Category, Difficulty, OptionItem, Question } from "@/types";

/**
 * Kategoriler ve sorular oturum başına BİR kez çekilir (bellek + sessionStorage).
 * Ortak ücretsiz kotayı korumak için realtime listener kullanılmaz.
 */
const mem: { cats?: Category[]; qs?: Question[] } = {};
const KEY_C = `${PREFIX}cache_categories`;
const KEY_Q = `${PREFIX}cache_questions`;

function readSS<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function writeSS(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* base64 görseller kotayı aşabilir: yalnızca bellekte tut */
  }
}

const opt = (o?: DocumentData): OptionItem => ({ text: o?.text || undefined, image: o?.image || undefined });

function mapQuestion(id: string, d: DocumentData): Question {
  const diff: Difficulty = ["kolay", "orta", "zor"].includes(d.difficulty) ? d.difficulty : "orta";
  return {
    id,
    categoryId: d.categoryId ?? "",
    difficulty: diff,
    text: d.text || undefined,
    image: d.image || undefined,
    options: Array.isArray(d.options) ? d.options.map(opt) : [],
    correctIndex: typeof d.correctIndex === "number" ? d.correctIndex : 0,
    explanation: d.explanation ? opt(d.explanation) : undefined,
    active: d.active !== false,
  };
}

export async function getCategories(force = false): Promise<Category[]> {
  if (!force) {
    if (mem.cats) return mem.cats;
    const ss = readSS<Category[]>(KEY_C);
    if (ss) return (mem.cats = ss);
  }
  const snap = await getDocs(collection(db, COL.categories));
  const cats = snap.docs
    .map((d) => ({ id: d.id, name: d.data().name ?? "", order: d.data().order ?? 0, color: d.data().color ?? "#2F3592" }))
    .sort((a, b) => a.order - b.order);
  mem.cats = cats;
  writeSS(KEY_C, cats);
  return cats;
}

/** Yalnızca aktif sorular döner (filtre istemcide: composite index gerekmez). */
export async function getQuestions(force = false): Promise<Question[]> {
  if (!force) {
    if (mem.qs) return mem.qs;
    const ss = readSS<Question[]>(KEY_Q);
    if (ss) return (mem.qs = ss);
  }
  const snap = await getDocs(collection(db, COL.questions));
  const qs = snap.docs.map((d) => mapQuestion(d.id, d.data())).filter((q) => q.active);
  mem.qs = qs;
  writeSS(KEY_Q, qs);
  return qs;
}

/** Admin soru/kategori değiştirince çağrılır. */
export function clearDataCache() {
  mem.cats = undefined;
  mem.qs = undefined;
  try {
    sessionStorage.removeItem(KEY_C);
    sessionStorage.removeItem(KEY_Q);
  } catch {}
}
