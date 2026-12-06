const MAP: Record<string, string> = {
  "auth/invalid-email": "E-posta adresi geçerli görünmüyor.",
  "auth/user-not-found": "Bu e-posta ile kayıtlı bir hesap bulunamadı.",
  "auth/wrong-password": "Şifre hatalı. Tekrar dene.",
  "auth/invalid-credential": "E-posta veya şifre hatalı.",
  "auth/email-already-in-use": "Bu e-posta zaten kayıtlı. Giriş yapmayı dene.",
  "auth/weak-password": "Şifre en az 6 karakter olmalı.",
  "auth/too-many-requests": "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.",
  "auth/network-request-failed": "İnternet bağlantını kontrol et.",
  "auth/popup-closed-by-user": "Giriş penceresi kapatıldı.",
  "auth/unauthorized-domain": "Bu alan adı Firebase'de yetkilendirilmemiş (Authorized domains).",
  "permission-denied": "Bu işlem için yetkin yok. Firestore kuralları eklenmiş mi?",
};

export function authErrorMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? "";
  return MAP[code] ?? "Bir sorun oluştu. Lütfen tekrar dene.";
}
