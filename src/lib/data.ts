import { collection, getDocs, type DocumentData } from "firebase/firestore";
import { db } from "./firebase";
import { COL, PREFIX } from "./collections";
import { shuffle } from "./utils";
import type { Category, Difficulty, Exam, OptionItem, Question } from "@/types";

/**
 * Kategoriler ve sorular oturum başına BİR kez çekilir (bellek + sessionStorage).
 * Ortak ücretsiz kotayı korumak için realtime listener kullanılmaz.
 */
const mem: { cats?: Category[]; qs?: Question[]; exams?: Exam[] } = {};
const KEY_C = `${PREFIX}cache_categories`;
const KEY_Q = `${PREFIX}cache_questions`;
const KEY_E = `${PREFIX}cache_exams`;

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

/** Pasif sorular dahil tümü (admin). Filtre istemcide yapılır: composite index gerekmez. */
export async function getAllQuestions(force = false): Promise<Question[]> {
  if (!force) {
    if (mem.qs) return mem.qs;
    const ss = readSS<Question[]>(KEY_Q);
    if (ss) return (mem.qs = ss);
  }
  const snap = await getDocs(collection(db, COL.questions));
  const qs = snap.docs.map((d) => mapQuestion(d.id, d.data()));
  mem.qs = qs;
  writeSS(KEY_Q, qs);
  return qs;
}

/** Admin soru/kategori değiştirince çağrılır. */
export function clearDataCache() {
  mem.cats = undefined;
  mem.qs = undefined;
  mem.exams = undefined;
  try {
    sessionStorage.removeItem(KEY_C);
    sessionStorage.removeItem(KEY_Q);
    sessionStorage.removeItem(KEY_E);
  } catch {}
}

function mapExam(id: string, d: DocumentData): Exam {
  const diff = ["kolay", "orta", "zor"].includes(d.rule?.difficulty) ? (d.rule.difficulty as Difficulty) : undefined;
  return {
    id,
    title: d.title ?? "Deneme",
    durationMin: typeof d.durationMin === "number" ? d.durationMin : 0,
    questionIds: Array.isArray(d.questionIds) ? d.questionIds : undefined,
    rule: d.rule ? { categoryId: d.rule.categoryId || undefined, difficulty: diff, count: Number(d.rule.count) || 0 } : undefined,
    published: d.published === true,
  };
}

/** Tüm denemeleri döner (yayınlanmamışlar dahil). Kullanıcı sayfaları published === true olanları süzer. */
export async function getExams(force = false): Promise<Exam[]> {
  if (!force) {
    if (mem.exams) return mem.exams;
    const ss = readSS<Exam[]>(KEY_E);
    if (ss) return (mem.exams = ss);
  }
  const snap = await getDocs(collection(db, COL.exams));
  const exams = snap.docs.map((d) => mapExam(d.id, d.data())).sort((a, b) => a.title.localeCompare(b.title, "tr"));
  mem.exams = exams;
  writeSS(KEY_E, exams);
  return exams;
}

/** Sabit listeyi sırasıyla, kuralı ise her seferinde rastgele seçerek soru listesine çevirir. */
export function resolveExamQuestions(exam: Exam, all: Question[]): Question[] {
  if (exam.questionIds && exam.questionIds.length > 0) {
    const byId = new Map(all.map((q) => [q.id, q]));
    return exam.questionIds.map((id) => byId.get(id)).filter((q): q is Question => !!q);
  }
  if (exam.rule) {
    const { categoryId, difficulty, count } = exam.rule;
    const pool = all.filter((q) => (!categoryId || q.categoryId === categoryId) && (!difficulty || q.difficulty === difficulty));
    return shuffle(pool).slice(0, count);
  }
  return [];
}

/** Yalnızca aktif sorular (öğrenci tarafı). */
export async function getQuestions(force = false): Promise<Question[]> {
  return (await getAllQuestions(force)).filter((q) => q.active);
}

/* ---- Admin yazmalarından sonra önbelleği yerel olarak güncelle (yeniden okuma maliyeti yok) ---- */
function patch<T extends { id: string }>(list: T[] | undefined, item: T | null, id: string, key: string, sort?: (a: T, b: T) => number) {
  if (!list) return undefined;
  const next = list.filter((x) => x.id !== id);
  if (item) next.push(item);
  if (sort) next.sort(sort);
  writeSS(key, next);
  return next;
}
export const cacheQuestion = (q: Question) => { mem.qs = patch(mem.qs, q, q.id, KEY_Q); };
export const uncacheQuestion = (id: string) => { mem.qs = patch(mem.qs, null, id, KEY_Q); };
export const cacheCategory = (c: Category) => { mem.cats = patch(mem.cats, c, c.id, KEY_C, (a, b) => a.order - b.order); };
export const uncacheCategory = (id: string) => { mem.cats = patch(mem.cats, null, id, KEY_C); };
export const cacheExam = (e: Exam) => { mem.exams = patch(mem.exams, e, e.id, KEY_E, (a, b) => a.title.localeCompare(b.title, "tr")); };
export const uncacheExam = (id: string) => { mem.exams = patch(mem.exams, null, id, KEY_E); };
