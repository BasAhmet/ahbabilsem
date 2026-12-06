/** Firestore doküman sınırı 1 MiB. Görsel dahil tüm alanlar için güvenli üst sınır: */
export const DOC_LIMIT_BYTES = 950_000;
export const QUESTION_IMAGE_CHARS = 200_000; // soru ve açıklama görseli (~200 KB)
export const OPTION_IMAGE_CHARS = 100_000; // şık görseli: 5 şık + 2 görsel toplamı sınırın altında kalır

export const byteLength = (s: string) => new TextEncoder().encode(s).length;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Görsel okunamadı.")); };
    img.src = url;
  });
}

/**
 * Görseli tarayıcıda küçültüp JPEG data URI'ye çevirir. Sonuç maxChars karakteri geçmez.
 * (Firestore'da base64 metin olarak saklandığı için sınır karakter sayısıdır.) SVG dosyaları olduğu gibi gömülür.
 */
export async function compressImage(file: File, maxChars = QUESTION_IMAGE_CHARS): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Lütfen bir görsel dosyası seç.");
  if (file.type === "image/svg+xml") {
    const uri = "data:image/svg+xml;utf8," + encodeURIComponent(await file.text());
    if (uri.length > maxChars) throw new Error("SVG dosyası çok büyük. Daha sade bir dosya veya URL kullan.");
    return uri;
  }
  const img = await loadImage(file);
  let maxDim = 900;
  let quality = 0.85;
  for (let i = 0; i < 14; i++) {
    const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * ratio));
    const h = Math.max(1, Math.round(img.height * ratio));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Tarayıcı görseli işleyemedi.");
    ctx.fillStyle = "#fff"; // saydam alanlar siyah olmasın
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const out = canvas.toDataURL("image/jpeg", quality);
    if (out.length <= maxChars) return out;
    if (quality > 0.55) quality -= 0.1;
    else maxDim = Math.round(maxDim * 0.8);
  }
  throw new Error("Görsel yeterince küçültülemedi. Daha küçük bir görsel dene veya URL kullan.");
}
