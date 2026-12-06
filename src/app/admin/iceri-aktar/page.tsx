"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getAllQuestions, getCategories } from "@/lib/data";
import { bulkSaveQuestions, saveCategory } from "@/lib/admin";
import { exportCSV, exportJSON, fold, parseImport, resolveCategory, SAMPLE_CSV, SAMPLE_JSON, type ImportRow } from "@/lib/import-export";
import { downloadText, PALETTE } from "@/lib/utils";
import type { Category, Question } from "@/types";
import Spinner from "@/components/ui/Spinner";

const today = () => new Date().toISOString().slice(0, 10);

export default function IceriAktarPage() {
  const [data, setData] = useState<{ qs: Question[]; cats: Category[] } | null>(null);
  const [parsed, setParsed] = useState<{ rows: ImportRow[]; fatal?: string; fileName: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getAllQuestions(), getCategories()])
      .then(([qs, cats]) => setData({ qs, cats }))
      .catch(() => setError("Veriler yüklenemedi."));
  }, []);

  const plan = useMemo(() => {
    if (!data || !parsed) return null;
    const existing = new Set(data.qs.map((q) => q.id));
    const newCats = new Map<string, string>(); // fold(ad) -> ad
    let created = 0, updated = 0, invalid = 0;
    for (const r of parsed.rows) {
      if (r.errors.length) { invalid++; continue; }
      if (!resolveCategory(r.categoryRef, data.cats)) newCats.set(fold(r.categoryRef), r.categoryRef);
      if (r.id && existing.has(r.id)) updated++;
      else created++;
    }
    return { existing, newCats, created, updated, invalid };
  }, [data, parsed]);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setResult("");
    setError("");
    const text = await f.text();
    setParsed({ ...parseImport(text, f.name), fileName: f.name });
  }

  async function run() {
    if (!data || !parsed || !plan) return;
    setBusy(true);
    setError("");
    setResult("");
    try {
      // 1) Eksik konuları oluştur
      const catIds = new Map<string, string>();
      let order = data.cats.reduce((m, c) => Math.max(m, c.order), 0);
      let i = data.cats.length;
      const cats = [...data.cats];
      for (const [key, name] of plan.newCats) {
        setProgress(`Konu oluşturuluyor: ${name}`);
        const c = await saveCategory({ name, order: ++order, color: PALETTE[i++ % PALETTE.length] });
        catIds.set(key, c.id);
        cats.push(c);
      }
      // 2) Soruları toplu yaz
      const items = parsed.rows
        .filter((r) => r.errors.length === 0)
        .map((r) => {
          const cat = resolveCategory(r.categoryRef, cats);
          const okId = r.id && /^[A-Za-z0-9_-]{1,100}$/.test(r.id) ? r.id : undefined; // geçersiz kimlik yok sayılır
          return { id: okId, isNew: okId ? !plan.existing.has(okId) : undefined, q: { ...r.question, categoryId: cat ? cat.id : catIds.get(fold(r.categoryRef))! } };
        });
      const saved = await bulkSaveQuestions(items, (d, t) => setProgress(`${d}/${t} soru yazıldı…`));
      setResult(`Tamamlandı: ${plan.created} yeni soru, ${plan.updated} güncelleme${plan.newCats.size ? `, ${plan.newCats.size} yeni konu` : ""}. (${saved.length} yazma)`);
      setParsed(null);
      setData({ qs: await getAllQuestions(), cats: await getCategories() }); // önbellekten gelir
    } catch {
      setError("İçe aktarma sırasında hata oluştu. Bazı sorular yazılmış olabilir, listeyi kontrol et. Yetkini ve bağlantını da kontrol et.");
    } finally {
      setBusy(false);
      setProgress("");
    }
  }

  if (!data) return error ? <p role="alert" className="error-box">{error}</p> : <Spinner />;
  const valid = plan ? plan.created + plan.updated : 0;
  const errorRows = parsed?.rows.filter((r) => r.errors.length) ?? [];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold">İçe ve dışa aktarma</h1>

      <section className="card space-y-3">
        <h2 className="text-2xl font-extrabold">Dışa aktar</h2>
        <p className="text-lg">Tüm sorular ({data.qs.length}, pasifler dahil) konu adlarıyla indirilir. İndirdiğin dosyayı düzenleyip geri yükleyebilirsin: kimliği (id) aynı olan sorular güncellenir.</p>
        <p className="text-base text-ink/70">Yüklenmiş (gömülü) görseller dosyada metin olarak yer alır, bu yüzden dosya büyük olabilir.</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className="btn btn-primary" disabled={data.qs.length === 0} onClick={() => downloadText(`bilsem-sorular-${today()}.json`, exportJSON(data.qs, data.cats), "application/json")}>JSON indir</button>
          <button className="btn btn-ghost" disabled={data.qs.length === 0} onClick={() => downloadText(`bilsem-sorular-${today()}.csv`, exportCSV(data.qs, data.cats), "text/csv")}>CSV indir (Excel)</button>
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="text-2xl font-extrabold">İçe aktar</h2>
        <div className="space-y-1 text-lg">
          <p>JSON veya CSV dosyası seç. Önce kontrol edilir, onayından sonra yazılır.</p>
          <p className="text-base text-ink/70">Doğru cevap A-E harfi (veya 1-5) olarak yazılır. Eksik konular otomatik oluşturulur. CSV ayırıcısı (; , veya sekme) otomatik anlaşılır.</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className="btn btn-ghost" onClick={() => downloadText("ornek-sorular.json", SAMPLE_JSON, "application/json")}>Örnek JSON</button>
          <button className="btn btn-ghost" onClick={() => downloadText("ornek-sorular.csv", SAMPLE_CSV, "text/csv")}>Örnek CSV</button>
        </div>
        <input type="file" accept=".json,.csv,.txt,application/json,text/csv" onChange={onFile} disabled={busy} aria-label="İçe aktarılacak dosya" className="block w-full text-base" />

        {error && <p role="alert" className="error-box">{error}</p>}
        {result && (
          <p role="status" className="rounded-xl bg-ok-soft px-4 py-3 text-base font-semibold text-ok">
            {result} <Link href="/admin/sorular" className="underline">Sorulara git</Link>
          </p>
        )}

        {parsed?.fatal && <p role="alert" className="error-box">{parsed.fatal}</p>}
        {parsed && !parsed.fatal && plan && (
          <div className="space-y-3">
            <p className="text-lg font-bold">{parsed.fileName}: {parsed.rows.length} satır</p>
            <ul className="space-y-1 text-lg">
              <li>Yeni eklenecek: <strong>{plan.created}</strong></li>
              <li>Güncellenecek: <strong>{plan.updated}</strong></li>
              <li className={plan.invalid ? "font-bold text-bad" : ""}>Hatalı (atlanacak): <strong>{plan.invalid}</strong></li>
              {plan.newCats.size > 0 && <li>Oluşturulacak yeni konular: <strong>{[...plan.newCats.values()].join(", ")}</strong></li>}
            </ul>
            {errorRows.length > 0 && (
              <div className="rounded-xl bg-bad-soft p-3">
                <p className="mb-1 font-extrabold text-bad">Hatalı satırlar</p>
                <ul className="max-h-64 space-y-1 overflow-y-auto text-base">
                  {errorRows.slice(0, 50).map((r) => (
                    <li key={r.line}><strong>Satır {r.line}:</strong> {r.errors.join(" ")}</li>
                  ))}
                  {errorRows.length > 50 && <li>…ve {errorRows.length - 50} satır daha.</li>}
                </ul>
              </div>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button className="btn btn-primary" disabled={busy || valid === 0} onClick={run}>
                {busy ? progress || "Yazılıyor…" : valid === 0 ? "Aktarılacak geçerli soru yok" : `${valid} soruyu içe aktar`}
              </button>
              <button className="btn btn-ghost" disabled={busy} onClick={() => setParsed(null)}>Vazgeç</button>
            </div>
            <p className="text-sm text-ink/70">Her yeni veya güncellenen soru 1 Firestore yazması harcar (diğer uygulamayla ortak günlük kota).</p>
          </div>
        )}
      </section>
    </div>
  );
}
