/**
 * Uygulama, projedeki diğer uygulamayla AYNI (default) Firestore veritabanını paylaşır.
 * Çakışmayı önlemek için tüm koleksiyonlar "bilsem_" önekiyle adlandırılır.
 * Koleksiyon adlarını koda gömme; her zaman buradan kullan.
 */
export const COL = {
  users: "bilsem_users",
  userStats: "bilsem_userStats",
  categories: "bilsem_categories",
  questions: "bilsem_questions",
  questionKeys: "bilsem_questionKeys",
  exams: "bilsem_exams",
  attempts: "bilsem_attempts",
  favorites: "bilsem_favorites",
} as const;
