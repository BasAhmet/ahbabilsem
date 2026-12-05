import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { COL } from "./collections";
import type { UserProfile } from "@/types";

export async function fetchProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, COL.users, uid));
  if (!snap.exists()) return null;
  const d = snap.data();
  return {
    studentName: d.studentName ?? "",
    grade: d.grade ?? "",
    role: d.role === "admin" ? "admin" : "user",
    streak: d.streak ?? 0,
    lastStudyDate: d.lastStudyDate ?? null,
  };
}

/** Rol her zaman "user" olarak açılır. Admin yapmak için Console'dan elle role alanı değiştirilir. */
export async function createProfile(uid: string, studentName: string, grade: string) {
  await setDoc(doc(db, COL.users, uid), {
    studentName: studentName.trim(),
    grade,
    role: "user",
    streak: 0,
    lastStudyDate: null,
    createdAt: serverTimestamp(),
  });
}

export const GRADES = ["Okul öncesi", "1. sınıf", "2. sınıf", "3. sınıf", "4. sınıf"];
