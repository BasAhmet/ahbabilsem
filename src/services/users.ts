import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { UserProfile } from "@/types";

export async function getProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export async function createProfile(
  uid: string,
  data: { parentEmail: string; studentName: string; grade: number }
) {
  // Rol her zaman "user"; admin ataması Firebase Console'dan elle yapılır.
  await setDoc(doc(db, "users", uid), {
    parentEmail: data.parentEmail,
    studentName: data.studentName.trim(),
    grade: data.grade,
    role: "user",
    createdAt: serverTimestamp(),
  });
}
