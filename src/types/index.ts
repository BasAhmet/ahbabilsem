export type Role = "user" | "admin";

export interface UserProfile {
  studentName: string;
  grade: string;
  role: Role;
  streak: number;
  lastStudyDate: string | null; // YYYY-MM-DD
}

export type Difficulty = "kolay" | "orta" | "zor";
export const DIFFICULTY_LABEL: Record<Difficulty, string> = { kolay: "Kolay", orta: "Orta", zor: "Zor" };

export interface Category {
  id: string;
  name: string;
  order: number;
  color: string;
}

/** Şık veya açıklama: metin ve/veya görsel. Görsel, https URL'si ya da data: URI (base64) olabilir. */
export interface OptionItem {
  text?: string;
  image?: string;
}

export interface Question {
  id: string;
  categoryId: string;
  difficulty: Difficulty;
  text?: string;
  image?: string;
  options: OptionItem[];
  correctIndex: number;
  explanation?: OptionItem;
  active: boolean;
}

export interface AnswerRecord {
  questionId: string;
  categoryId: string;
  selected: number | null; // null = boş
  correct: boolean;
  timeSec: number;
}

export interface RunResult {
  answers: AnswerRecord[];
  correct: number;
  wrong: number;
  blank: number;
  durationSec: number;
  startedAt: number; // ms
}

export type AttemptMode = "study" | "exam" | "random" | "wrong";

export interface Exam {
  id: string;
  title: string;
  durationMin: number; // 0 = süre önerilmemiş
  questionIds?: string[]; // sabit soru listesi
  rule?: { categoryId?: string; difficulty?: Difficulty; count: number }; // ya da kural
  published: boolean;
}

export interface Attempt {
  id: string;
  mode: AttemptMode;
  timed: boolean;
  examId?: string;
  categoryId?: string;
  startedAt: number; // ms
  finishedAt: number; // ms
  durationSec: number;
  answers: AnswerRecord[];
  correct: number;
  wrong: number;
  blank: number;
  total: number;
  categoryBreakdown: Record<string, { correct: number; total: number }>;
}
