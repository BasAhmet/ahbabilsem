import type { Category, Difficulty, OptionItem, Question } from "@/types";
import { byteLength, DOC_LIMIT_BYTES } from "./image";

/* ================= Yardımcılar ================= */
/** Anahtar/başlık adlarını sadeleştirir: "Doğru Cevap" -> "dogru_cevap". */
export const fold = (s: string) =>
  s.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c").replace(/\s+/g, "_").trim();

const foldKeys = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [fold(k), v]));
const str = (v: unknown) => (v === undefined || v === null ? undefined : String(v).trim() || undefined);
const LETTERS = "ABCDE";

export interface ImportRow {
  line: number;
  id?: string;
  categoryRef: string;
  question: Omit<Question, "id" | "categoryId">;
  errors: string[];
}

/* ================= CSV ================= */
export function parseCSV(text: string): string[][] {
  const t = text.replace(/^\uFEFF/, "");
  const first = t.split(/\r?\n/, 1)[0] ?? "";
  const count = (c: string) => first.split(c).length - 1;
  const delim = [";", ",", "\t"].reduce((best, c) => (count(c) > count(best) ? c : best), ";");

  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (quoted) {
      if (ch === '"') {
        if (t[i + 1] === '"') { cur += '"'; i++; }
        else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { row.push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && t[i + 1] === "\n") i++;
      row.push(cur); cur = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cur += ch;
  }
  row.push(cur);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

function csvToItems(rows: string[][]): Record<string, unknown>[] {
  const header = rows[0].map(fold);
  return rows.slice(1).map((r) => {
    const o: Record<string, string> = {};
    header.forEach((h, i) => { if (h) o[h] = r[i] ?? ""; });
    const secenekler = LETTERS.split("").map((L) => ({ metin: o[`${L.toLowerCase()}_metin`] ?? "", gorsel: o[`${L.toLowerCase()}_gorsel`] ?? "" }));
    while (secenekler.length > 0 && !secenekler[secenekler.length - 1].metin.trim() && !secenekler[secenekler.length - 1].gorsel.trim()) secenekler.pop();
    return { ...o, secenekler };
  });
}

/* ================= Normalizasyon + doğrulama ================= */
function normalizeItem(raw: unknown, line: number): ImportRow {
  const errors: string[] = [];
  const o = foldKeys((raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>);
  const pick = (...keys: string[]) => {
    for (const k of keys) {
      const v = o[k];
      if (v !== undefined && v !== null && String(v).trim() !== "") return v;
    }
    return undefined;
  };

  const categoryRef = str(pick("kategori", "konu", "category", "categoryname", "categoryid")) ?? "";
  if (!categoryRef) errors.push("Kategori boş.");

  const dRaw = str(pick("zorluk", "difficulty"))?.toLocaleLowerCase("tr");
  const dMap: Record<string, Difficulty> = { kolay: "kolay", easy: "kolay", orta: "orta", medium: "orta", zor: "zor", hard: "zor" };
  let difficulty: Difficulty = "orta";
  if (dRaw) {
    if (dMap[dRaw]) difficulty = dMap[dRaw];
    else errors.push(`Zorluk geçersiz: "${dRaw}" (kolay, orta veya zor olmalı).`);
  }

  const text = str(pick("metin", "soru_metni", "soru", "text"));
  const image = str(pick("gorsel", "soru_gorsel", "image"));
  if (!text && !image) errors.push("Soru metni veya görseli yok.");

  const rawOpts = pick("secenekler", "siklar", "options");
  const options: OptionItem[] = Array.isArray(rawOpts)
    ? rawOpts.map((x) => {
        if (x && typeof x === "object") {
          const f = foldKeys(x as Record<string, unknown>);
          return { text: str(f.metin ?? f.text), image: str(f.gorsel ?? f.image) };
        }
        return { text: str(x) };
      })
    : [];
  if (options.length < 2 || options.length > 5) errors.push(`Şık sayısı 2 ile 5 arasında olmalı (bulunan: ${options.length}).`);
  options.forEach((op, i) => { if (!op.text && !op.image) errors.push(`${LETTERS[i] ?? i + 1} şıkkı boş.`); });

  let correctIndex = -1;
  const ci = pick("correctindex");
  if (ci !== undefined) correctIndex = Number(ci); // 0 tabanlı
  else {
    const d = pick("dogru", "dogru_cevap", "cevap", "correct");
    if (d !== undefined) {
      const s = String(d).trim().toUpperCase();
      const li = LETTERS.indexOf(s);
      correctIndex = s.length === 1 && li >= 0 ? li : Number(s) - 1; // harf veya 1 tabanlı sayı
    }
  }
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex >= options.length) errors.push("Doğru cevap geçersiz (A-E harfi veya şık numarası).");

  const ex = pick("aciklama", "explanation");
  const exObj = ex && typeof ex === "object" ? foldKeys(ex as Record<string, unknown>) : null;
  const expText = str(exObj ? exObj.metin ?? exObj.text : ex) ?? str(pick("aciklama_metni"));
  const expImage = str(exObj ? exObj.gorsel ?? exObj.image : undefined) ?? str(pick("aciklama_gorsel"));

  const a = pick("aktif", "active");
  const active = !(a === false || ["false", "0", "hayir", "pasif", "no", "h"].includes(fold(String(a ?? ""))));

  const question: ImportRow["question"] = {
    difficulty,
    text,
    image,
    options,
    correctIndex,
    explanation: expText || expImage ? { text: expText, image: expImage } : undefined,
    active,
  };
  const size = byteLength(JSON.stringify(question));
  if (size > DOC_LIMIT_BYTES) errors.push(`Soru çok büyük (${Math.round(size / 1024)} KB). Görselleri küçült veya URL kullan.`);

  return { line, id: str(pick("id")), categoryRef, question, errors };
}

export function parseImport(text: string, fileName: string): { rows: ImportRow[]; fatal?: string } {
  const trimmed = text.trim();
  if (!trimmed) return { rows: [], fatal: "Dosya boş." };
  const isJson = /\.json$/i.test(fileName) || trimmed.startsWith("[") || trimmed.startsWith("{");
  try {
    if (isJson) {
      const data = JSON.parse(trimmed);
      const list = Array.isArray(data) ? data : Array.isArray(data?.sorular) ? data.sorular : Array.isArray(data?.questions) ? data.questions : null;
      if (!list) return { rows: [], fatal: "JSON bir soru listesi (dizi) olmalı." };
      return { rows: list.map((x: unknown, i: number) => normalizeItem(x, i + 1)) };
    }
    const grid = parseCSV(trimmed);
    if (grid.length < 2) return { rows: [], fatal: "CSV'de başlık satırından sonra en az bir soru satırı olmalı." };
    return { rows: csvToItems(grid).map((x, i) => normalizeItem(x, i + 2)) };
  } catch {
    return { rows: [], fatal: "Dosya okunamadı. Biçimi kontrol et (geçerli JSON veya CSV olmalı)." };
  }
}

export function resolveCategory(ref: string, cats: Category[]): Category | null {
  return cats.find((c) => c.id === ref) ?? cats.find((c) => fold(c.name) === fold(ref)) ?? null;
}

/* ================= Dışa aktarma ================= */
const catName = (id: string, cats: Category[]) => cats.find((c) => c.id === id)?.name ?? id;

export function exportJSON(qs: Question[], cats: Category[]): string {
  const clean = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const out = qs.map((q) =>
    clean({
      id: q.id,
      kategori: catName(q.categoryId, cats),
      zorluk: q.difficulty,
      metin: q.text,
      gorsel: q.image,
      secenekler: q.options.map((o) => clean({ metin: o.text, gorsel: o.image })),
      dogru: LETTERS[q.correctIndex],
      aciklama: q.explanation ? clean({ metin: q.explanation.text, gorsel: q.explanation.image }) : undefined,
      aktif: q.active,
    })
  );
  return JSON.stringify(out, null, 2);
}

const CSV_HEADER = ["id", "kategori", "zorluk", "soru_metni", "soru_gorsel", ...LETTERS.split("").flatMap((L) => [`${L.toLowerCase()}_metin`, `${L.toLowerCase()}_gorsel`]), "dogru", "aciklama_metni", "aciklama_gorsel", "aktif"];
const esc = (v: string) => (/[;"\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Excel (Türkçe) için ; ayırıcı ve UTF-8 BOM. */
export function exportCSV(qs: Question[], cats: Category[]): string {
  const lines = qs.map((q) => {
    const opt = LETTERS.split("").flatMap((_, i) => [q.options[i]?.text ?? "", q.options[i]?.image ?? ""]);
    return [q.id, catName(q.categoryId, cats), q.difficulty, q.text ?? "", q.image ?? "", ...opt, LETTERS[q.correctIndex] ?? "", q.explanation?.text ?? "", q.explanation?.image ?? "", q.active ? "evet" : "hayır"].map(esc).join(";");
  });
  return "\uFEFF" + [CSV_HEADER.join(";"), ...lines].join("\r\n");
}

export const SAMPLE_JSON = JSON.stringify(
  [
    { kategori: "Sayı dizileri", zorluk: "kolay", metin: "2, 4, 6, 8, ?", secenekler: [{ metin: "9" }, { metin: "10" }, { metin: "12" }, { metin: "14" }], dogru: "B", aciklama: { metin: "Her sayı 2 artıyor." }, aktif: true },
    { kategori: "Şekil örüntüleri", zorluk: "orta", metin: "Sıradaki şekil hangisi?", gorsel: "https://ornek.com/soru1.png", secenekler: [{ gorsel: "https://ornek.com/a.png" }, { gorsel: "https://ornek.com/b.png" }, { gorsel: "https://ornek.com/c.png" }, { gorsel: "https://ornek.com/d.png" }], dogru: "C" },
  ],
  null,
  2
);

export const SAMPLE_CSV =
  "\uFEFF" +
  [
    CSV_HEADER.join(";"),
    ["", "Sayı dizileri", "kolay", "2, 4, 6, 8, ?", "", "9", "", "10", "", "12", "", "14", "", "", "", "B", "Her sayı 2 artıyor.", "", "evet"].map(esc).join(";"),
  ].join("\r\n");
