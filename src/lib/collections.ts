/**
 * TÜM Firestore koleksiyon adları burada tanımlanır.
 * Kodun başka hiçbir yerinde ham koleksiyon adı ("users", "questions" vb.) kullanılmaz.
 * Prefix'siz koleksiyonlar diğer uygulamaya aittir: asla okuma/yazma yapma.
 */
const raw = process.env.NEXT_PUBLIC_COLLECTION_PREFIX || "bilsem_";
export const PREFIX = raw.startsWith("bilsem") ? raw : "bilsem_";

export const COL = {
  users: `${PREFIX}users`,
  categories: `${PREFIX}categories`,
  questions: `${PREFIX}questions`,
  exams: `${PREFIX}exams`,
  attempts: `${PREFIX}attempts`,
  favorites: `${PREFIX}favorites`,
} as const;

/** Storage kullanılırsa tüm dosyalar bu klasörün altında tutulur. */
export const STORAGE_ROOT = "bilsem/";
