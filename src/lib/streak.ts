import { doc, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import { COL } from "./collections";
import type { UserProfile } from "@/types";

export function todayStr(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Günde en fazla bir yazma yapar. Dün çalıştıysa seri artar, ara verildiyse 1'e döner. */
export async function touchStreak(uid: string, profile: UserProfile) {
  const today = todayStr();
  if (profile.lastStudyDate === today) return;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  const streak = profile.lastStudyDate === todayStr(y) ? profile.streak + 1 : 1;
  await updateDoc(doc(db, COL.users, uid), { streak, lastStudyDate: today });
}
