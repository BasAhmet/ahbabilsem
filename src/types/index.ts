import type { Timestamp } from "firebase/firestore";

export type Role = "user" | "admin";

export interface UserProfile {
  parentEmail: string;
  studentName: string;
  grade: number;
  role: Role;
  createdAt: Timestamp;
}

export interface Category {
  id: string;
  name: string;
  order: number;
  active: boolean;
}

export interface QuestionOption {
  text?: string;
  /** base64 data URL veya harici URL */
  image?: string;
}

export interface Question {
  id: string;
  categoryId: string;
  difficulty: 1 | 2 | 3;
  text?: string;
  image?: string;
  options: QuestionOption[];
  active: boolean;
  wrongCount: number;
  solveCount: number;
}

/** Doğru cevap burada; istemci okuyamaz, sunucu okur. */
export interface QuestionKey {
  correctIndex: number;
  explanationText?: string;
  explanationImage?: string;
}
