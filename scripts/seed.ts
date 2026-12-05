/**
 * Örnek veri yükler. SADECE bilsem_ koleksiyonlarına yazar.
 * Çalıştırma: .env.local içine SEED_ADMIN_EMAIL ve SEED_ADMIN_PASSWORD ekle
 * (e-posta/şifre ile girilen ve role: "admin" olan hesap), sonra: npm run seed
 * İşi bitince bu iki satırı .env.local'dan sil. Belge kimlikleri sabittir, tekrar çalıştırmak çoğaltmaz.
 */
import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword } from "firebase/auth";
import { doc, getFirestore, serverTimestamp, writeBatch } from "firebase/firestore";
import { COL } from "../src/lib/collections";

type Shape = { k: "c" | "s" | "t"; f: string };
const svg = (w: number, inner: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 100" width="${w}" height="100">${inner}</svg>`);
const draw = (s: Shape, x: number) =>
  s.k === "c"
    ? `<circle cx="${x + 50}" cy="50" r="32" fill="${s.f}"/>`
    : s.k === "s"
    ? `<rect x="${x + 18}" y="18" width="64" height="64" rx="6" fill="${s.f}"/>`
    : `<polygon points="${x + 50},16 ${x + 84},82 ${x + 16},82" fill="${s.f}"/>`;
const one = (s: Shape) => svg(100, draw(s, 0));
const seq = (items: (Shape | null)[]) =>
  svg(
    items.length * 100,
    items
      .map((s, i) =>
        s
          ? draw(s, i * 100)
          : `<rect x="${i * 100 + 18}" y="18" width="64" height="64" rx="10" fill="none" stroke="#2F3592" stroke-width="4" stroke-dasharray="8 6"/><text x="${i * 100 + 50}" y="64" font-size="40" text-anchor="middle" fill="#2F3592" font-family="sans-serif">?</text>`
      )
      .join("")
  );

const RED = "#E5484D", BLUE = "#2F3592", GREEN = "#1FA67A";
const c = (f: string): Shape => ({ k: "c", f });
const s = (f: string): Shape => ({ k: "s", f });
const t = (f: string): Shape => ({ k: "t", f });

const categories = [
  { id: "seed_sekil", name: "Şekil örüntüleri", order: 1, color: "#2F3592" },
  { id: "seed_sayi", name: "Sayı dizileri", order: 2, color: "#FFC83D" },
  { id: "seed_mantik", name: "Mantık", order: 3, color: "#1FA67A" },
];

const questions = [
  {
    id: "seed_q1", categoryId: "seed_sekil", difficulty: "kolay",
    text: "Sıradaki şekil hangisi olmalı?", image: seq([c(BLUE), s(BLUE), c(BLUE), s(BLUE), c(BLUE), null]),
    options: [{ image: one(s(BLUE)) }, { image: one(c(BLUE)) }, { image: one(t(BLUE)) }, { image: one(s(RED)) }],
    correctIndex: 0, explanation: { text: "Daire ve kare sırayla tekrar ediyor. Daireden sonra kare gelir." },
  },
  {
    id: "seed_q2", categoryId: "seed_sekil", difficulty: "orta",
    text: "Örüntüyü tamamla.", image: seq([c(RED), c(BLUE), c(RED), c(BLUE), c(RED), null]),
    options: [{ image: one(c(RED)) }, { image: one(c(BLUE)) }, { image: one(s(BLUE)) }, { image: one(s(RED)) }],
    correctIndex: 1, explanation: { text: "Kırmızı ve mavi daireler sırayla gidiyor. Kırmızıdan sonra mavi gelir." },
  },
  {
    id: "seed_q3", categoryId: "seed_sekil", difficulty: "orta",
    text: "Soru işareti yerine hangisi gelmeli?", image: seq([t(GREEN), s(GREEN), c(GREEN), t(GREEN), s(GREEN), null]),
    options: [{ image: one(c(GREEN)) }, { image: one(t(GREEN)) }, { image: one(s(GREEN)) }, { image: one(c(RED)) }],
    correctIndex: 0, explanation: { text: "Üçgen, kare, daire üçlüsü tekrar ediyor. Sıradaki daire." },
  },
  {
    id: "seed_q4", categoryId: "seed_sayi", difficulty: "kolay",
    text: "2, 4, 6, 8, ?",
    options: [{ text: "9" }, { text: "10" }, { text: "12" }, { text: "14" }],
    correctIndex: 1, explanation: { text: "Her sayı bir öncekinden 2 fazla." },
  },
  {
    id: "seed_q5", categoryId: "seed_sayi", difficulty: "orta",
    text: "3, 6, 12, 24, ?",
    options: [{ text: "30" }, { text: "36" }, { text: "48" }, { text: "27" }],
    correctIndex: 2, explanation: { text: "Her sayı bir öncekinin 2 katı. 24 × 2 = 48." },
  },
  {
    id: "seed_q6", categoryId: "seed_mantik", difficulty: "kolay",
    text: "Ali, Ayşe'den uzun. Ayşe, Can'dan uzun. En kısa kimdir?",
    options: [{ text: "Ali" }, { text: "Ayşe" }, { text: "Can" }, { text: "Bilinemez" }],
    correctIndex: 2, explanation: { text: "Sıralama Ali > Ayşe > Can. En kısa Can." },
  },
];

async function main() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) throw new Error("SEED_ADMIN_EMAIL ve SEED_ADMIN_PASSWORD .env.local içinde tanımlı olmalı.");

  const app = initializeApp({
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  });
  await signInWithEmailAndPassword(getAuth(app), email, password);
  const db = getFirestore(app);

  const batch = writeBatch(db);
  for (const { id, ...data } of categories) batch.set(doc(db, COL.categories, id), data);
  for (const { id, ...data } of questions) batch.set(doc(db, COL.questions, id), { ...data, active: true, createdAt: serverTimestamp() });
  batch.set(doc(db, COL.exams, "seed_exam1"), {
    title: "Örnek deneme 1",
    durationMin: 10,
    questionIds: questions.map((q) => q.id),
    published: true,
    createdAt: serverTimestamp(),
  });
  await batch.commit();
  console.log(`Tamam: ${categories.length} kategori, ${questions.length} soru, 1 deneme yazıldı (${COL.categories}, ${COL.questions}, ${COL.exams}).`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e.message ?? e);
  process.exit(1);
});
