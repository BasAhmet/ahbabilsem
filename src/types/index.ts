export type Role = "user" | "admin";

export interface UserProfile {
  studentName: string;
  grade: string;
  role: Role;
  streak: number;
  lastStudyDate: string | null; // YYYY-MM-DD
}
