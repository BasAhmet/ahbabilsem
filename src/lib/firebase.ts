import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Hot reload'da "already initialized" hatası vermesin.
export const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth: Auth = getAuth(app);

/**
 * Veritabanı kimliği ortam değişkeninden okunur.
 * Ücretsiz planda "(default)" kullanılır; adlandırılmış DB (ör. "bilsem") açabilirsen
 * değişkeni değiştirmen yeterli. Tüm çağrılar getFirestore(app, id) ile yapılır.
 * Not: "(default)" paylaşımlı olduğu için koleksiyonlar "bilsem_" önekiyle ayrılır (bkz. collections.ts).
 */
export const FIRESTORE_DATABASE_ID =
  process.env.NEXT_PUBLIC_FIRESTORE_DATABASE_ID || "(default)";

export const db: Firestore = getFirestore(app, FIRESTORE_DATABASE_ID);

/** Analytics yalnızca tarayıcıda ve desteklendiğinde başlatılır. */
export async function initAnalytics() {
  if (typeof window === "undefined") return null;
  try {
    const { getAnalytics, isSupported } = await import("firebase/analytics");
    if (!(await isSupported())) return null;
    return getAnalytics(app);
  } catch {
    return null;
  }
}

/** Storage kullanılırsa tüm dosyalar bu önek altında tutulur. */
export const STORAGE_PREFIX = "bilsem/";
