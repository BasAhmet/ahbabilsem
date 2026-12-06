import { collection, deleteDoc, doc, getDocs, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { db } from "./firebase";
import { COL } from "./collections";

/** Favoriler oturum başına tek sorguyla çekilir; değişiklikler önbelleğe yerel yansıtılır. */
let cache: { uid: string; ids: Set<string> } | null = null;
let inflight: Promise<Set<string>> | null = null;

export async function getFavoriteIds(uid: string): Promise<Set<string>> {
  if (cache?.uid === uid) return cache.ids;
  if (!inflight) {
    inflight = getDocs(query(collection(db, COL.favorites), where("uid", "==", uid)))
      .then((snap) => {
        const ids = new Set<string>(snap.docs.map((d) => d.data().questionId as string));
        cache = { uid, ids };
        return ids;
      })
      .finally(() => { inflight = null; });
  }
  return inflight;
}

export async function setFavorite(uid: string, questionId: string, on: boolean) {
  const ref = doc(db, COL.favorites, `${uid}_${questionId}`); // kural: belge kimliği uid_questionId
  if (on) await setDoc(ref, { uid, questionId, createdAt: serverTimestamp() });
  else await deleteDoc(ref);
  if (cache?.uid === uid) {
    if (on) cache.ids.add(questionId);
    else cache.ids.delete(questionId);
  }
}
