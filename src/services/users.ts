import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COL } from "@/lib/collections";
import type { UserProfile } from "@/types";

const PROFILE_TIMEOUT_MS = 10000;

/**
 * Profili okur. Veritabanı yoksa / ulaşılamıyorsa Firestore sonsuza kadar bekleyebildiği için
 * 10 sn sonra hata fırlatır. Belge yoksa null döner (hata DEĞİL).
 */
export async function getProfile(uid: string): Promise<UserProfile | null> {
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(Object.assign(new Error("timeout"), { code: "profile-timeout" })), PROFILE_TIMEOUT_MS)
  );
  const snap = await Promise.race([getDoc(doc(db, COL.users, uid)), timeout]);
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function createProfile(
  uid: string,
  data: { parentEmail: string; studentName: string; grade: number }
) {
  // Rol her zaman "user"; admin ataması Firebase Console'dan elle yapılır.
  await setDoc(doc(db, COL.users, uid), {
    parentEmail: data.parentEmail,
    studentName: data.studentName.trim(),
    grade: data.grade,
    role: "user",
    createdAt: serverTimestamp(),
  });
}
