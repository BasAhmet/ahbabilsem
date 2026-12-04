const MESSAGES: Record<string, string> = {
  "auth/invalid-email": "E-posta adresi geçerli görünmüyor.",
  "auth/user-not-found": "Bu e-posta ile kayıtlı bir hesap bulunamadı.",
  "auth/wrong-password": "Şifre hatalı. Tekrar dene ya da şifreni sıfırla.",
  "auth/invalid-credential": "E-posta veya şifre hatalı.",
  "auth/email-already-in-use": "Bu e-posta zaten kayıtlı. Giriş yapmayı dene.",
  "auth/weak-password": "Şifre en az 6 karakter olmalı.",
  "auth/too-many-requests": "Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.",
  "auth/network-request-failed": "İnternet bağlantını kontrol et.",
  "auth/popup-closed-by-user": "Google penceresi kapatıldı. Tekrar dene.",
  "auth/popup-blocked": "Tarayıcı açılır pencereyi engelledi. İzin verip tekrar dene.",
  "auth/unauthorized-domain":
    "Bu alan adı Firebase'de yetkili değil. Authorized domains listesine ekle.",
  "permission-denied": "Bu işlem için yetkin yok.",
};

export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  return MESSAGES[code] ?? "Bir sorun oluştu. Biraz sonra tekrar dene.";
}
