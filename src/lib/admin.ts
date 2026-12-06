import { collection, deleteDoc, deleteField, doc, getDocs, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "./firebase";
import { COL } from "./collections";
import { cacheCategory, cacheExam, cacheQuestion, uncacheCategory, uncacheExam, uncacheQuestion } from "./data";
import { byteLength } from "./image";
import type { Category, Exam, OptionItem, Question, UserProfile } from "@/types";

/* Tüm yazmalar yalnızca bilsem_ koleksiyonlarına gider (COL sabitleri). Kurallar admin olmayanı reddeder. */

const clean = (o: OptionItem): OptionItem => {
  const r: OptionItem = {};
  if (o.text?.trim()) r.text = o.text.trim();
  if (o.image) r.image = o.image;
  return r;
};
const stripUndefined = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const undefinedToDelete = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v === undefined ? deleteField() : v]));

/* ---------- Sorular ---------- */
export type QuestionInput = Omit<Question, "id">;

export function normalizeQuestion(q: QuestionInput): QuestionInput {
  const exp = q.explanation ? clean(q.explanation) : undefined;
  return {
    categoryId: q.categoryId,
    difficulty: q.difficulty,
    text: q.text?.trim() || undefined,
    image: q.image || undefined,
    options: q.options.map(clean),
    correctIndex: q.correctIndex,
    explanation: exp && (exp.text || exp.image) ? exp : undefined,
    active: q.active,
  };
}

export async function saveQuestion(input: QuestionInput, id?: string): Promise<Question> {
  const q = normalizeQuestion(input);
  const body = q as unknown as Record<string, unknown>;
  let qid = id;
  if (id) {
    await updateDoc(doc(db, COL.questions, id), { ...undefinedToDelete(body), updatedAt: serverTimestamp() });
  } else {
    const ref = doc(collection(db, COL.questions));
    qid = ref.id;
    await setDoc(ref, { ...stripUndefined(body), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  const saved: Question = { id: qid!, ...q };
  cacheQuestion(saved);
  return saved;
}

export async function setQuestionActive(q: Question, active: boolean) {
  await updateDoc(doc(db, COL.questions, q.id), { active, updatedAt: serverTimestamp() });
  cacheQuestion({ ...q, active });
}

export async function deleteQuestion(id: string) {
  await deleteDoc(doc(db, COL.questions, id));
  uncacheQuestion(id);
}

/* ---------- Kategoriler ---------- */
export async function saveCategory(input: Omit<Category, "id">, id?: string): Promise<Category> {
  const data = { name: input.name.trim(), order: input.order, color: input.color };
  let cid = id;
  if (id) await updateDoc(doc(db, COL.categories, id), { ...data, updatedAt: serverTimestamp() });
  else {
    const ref = doc(collection(db, COL.categories));
    cid = ref.id;
    await setDoc(ref, { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  const saved = { id: cid!, ...data };
  cacheCategory(saved);
  return saved;
}

export async function deleteCategory(id: string) {
  await deleteDoc(doc(db, COL.categories, id));
  uncacheCategory(id);
}

/* ---------- Denemeler ---------- */
export type ExamInput = Omit<Exam, "id">;

export async function saveExam(input: ExamInput, id?: string): Promise<Exam> {
  const body: Record<string, unknown> = {
    title: input.title.trim(),
    durationMin: input.durationMin,
    published: input.published,
    questionIds: input.questionIds && input.questionIds.length > 0 ? input.questionIds : undefined,
    rule: input.rule
      ? stripUndefined({ categoryId: input.rule.categoryId || undefined, difficulty: input.rule.difficulty || undefined, count: input.rule.count })
      : undefined,
  };
  let eid = id;
  if (id) await updateDoc(doc(db, COL.exams, id), { ...undefinedToDelete(body), updatedAt: serverTimestamp() });
  else {
    const ref = doc(collection(db, COL.exams));
    eid = ref.id;
    await setDoc(ref, { ...stripUndefined(body), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  const saved: Exam = { id: eid!, ...input, title: input.title.trim() };
  cacheExam(saved);
  return saved;
}

export async function setExamPublished(e: Exam, published: boolean) {
  await updateDoc(doc(db, COL.exams, e.id), { published, updatedAt: serverTimestamp() });
  cacheExam({ ...e, published });
}

export async function deleteExam(id: string) {
  await deleteDoc(doc(db, COL.exams, id));
  uncacheExam(id);
}

/* ---------- Toplu soru yazma ---------- */
/** id yok: otomatik kimlik. id var + isNew: o kimlikle oluştur. id var + !isNew: mevcut soruyu güncelle. */
export interface BulkItem { id?: string; isNew?: boolean; q: QuestionInput }

/** 200 işlem / ~8 MB'lık gruplar halinde batch yazar (Firestore: 500 işlem, 10 MiB sınırı). */
export async function bulkSaveQuestions(items: BulkItem[], onProgress?: (done: number, total: number) => void): Promise<Question[]> {
  const committed: Question[] = [];
  let pending: Question[] = [];
  let batch = writeBatch(db);
  let bytes = 0;

  const flush = async () => {
    if (pending.length === 0) return;
    await batch.commit();
    pending.forEach(cacheQuestion);
    committed.push(...pending);
    pending = [];
    batch = writeBatch(db);
    bytes = 0;
    onProgress?.(committed.length, items.length);
  };

  for (const it of items) {
    const q = normalizeQuestion(it.q);
    const body = q as unknown as Record<string, unknown>;
    const size = byteLength(JSON.stringify(body));
    if (pending.length >= 200 || bytes + size > 8_000_000) await flush();
    if (it.id && !it.isNew) {
      batch.update(doc(db, COL.questions, it.id), { ...undefinedToDelete(body), updatedAt: serverTimestamp() });
      pending.push({ id: it.id, ...q });
    } else if (it.id) {
      batch.set(doc(db, COL.questions, it.id), { ...stripUndefined(body), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      pending.push({ id: it.id, ...q });
    } else {
      const ref = doc(collection(db, COL.questions));
      batch.set(ref, { ...stripUndefined(body), createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      pending.push({ id: ref.id, ...q });
    }
    bytes += size;
  }
  await flush();
  return committed;
}

/* ---------- Kullanıcılar (yalnızca bilsem_users profilleri) ---------- */
export type ProfileRow = UserProfile & { uid: string };

export async function fetchAllProfiles(): Promise<ProfileRow[]> {
  const snap = await getDocs(collection(db, COL.users));
  return snap.docs
    .map((d) => {
      const x = d.data();
      return {
        uid: d.id,
        studentName: x.studentName ?? "",
        grade: x.grade ?? "",
        role: (x.role === "admin" ? "admin" : "user") as UserProfile["role"],
        streak: x.streak ?? 0,
        lastStudyDate: x.lastStudyDate ?? null,
      };
    })
    .sort((a, b) => a.studentName.localeCompare(b.studentName, "tr"));
}

/** Birden çok soruyu siler (400'erli gruplar). */
export async function deleteQuestions(ids: string[]) {
  for (let i = 0; i < ids.length; i += 400) {
    const part = ids.slice(i, i + 400);
    const batch = writeBatch(db);
    part.forEach((id) => batch.delete(doc(db, COL.questions, id)));
    await batch.commit();
    part.forEach(uncacheQuestion);
  }
}
