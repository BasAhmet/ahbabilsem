"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DIFFICULTY_LABEL, type Category, type Difficulty, type OptionItem, type Question } from "@/types";
import { normalizeQuestion, saveQuestion, type QuestionInput } from "@/lib/admin";
import { byteLength, DOC_LIMIT_BYTES, OPTION_IMAGE_CHARS, QUESTION_IMAGE_CHARS } from "@/lib/image";
import { OPTION_LETTERS } from "@/lib/utils";
import ImageField from "./ImageField";

export default function QuestionForm({ initial, cats }: { initial?: Question; cats: Category[] }) {
  const router = useRouter();
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? cats[0]?.id ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? "orta");
  const [text, setText] = useState(initial?.text ?? "");
  const [image, setImage] = useState<string | undefined>(initial?.image);
  const [options, setOptions] = useState<OptionItem[]>(initial?.options?.length ? initial.options : [{}, {}, {}, {}]);
  const [correctIndex, setCorrectIndex] = useState(initial?.correctIndex ?? 0);
  const [expText, setExpText] = useState(initial?.explanation?.text ?? "");
  const [expImage, setExpImage] = useState<string | undefined>(initial?.explanation?.image);
  const [active, setActive] = useState(initial?.active ?? true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const input: QuestionInput = useMemo(
    () => normalizeQuestion({ categoryId, difficulty, text, image, options, correctIndex, explanation: { text: expText, image: expImage }, active }),
    [categoryId, difficulty, text, image, options, correctIndex, expText, expImage, active]
  );
  const size = useMemo(() => byteLength(JSON.stringify(input)), [input]);
  const over = size > DOC_LIMIT_BYTES;

  const setOpt = (i: number, patch: OptionItem) => setOptions((o) => o.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  function addOption() {
    if (options.length < 5) setOptions((o) => [...o, {}]);
  }
  function removeOption(i: number) {
    if (options.length <= 2) return;
    setOptions((o) => o.filter((_, j) => j !== i));
    setCorrectIndex((c) => (c === i ? 0 : c > i ? c - 1 : c));
  }

  function validate(): string {
    if (!categoryId) return "Bir konu seç.";
    if (!input.text && !input.image) return "Soru için metin veya görsel ekle.";
    const empty = input.options.findIndex((o) => !o.text && !o.image);
    if (empty >= 0) return `${OPTION_LETTERS[empty]} şıkkı boş. Metin veya görsel ekle ya da şıkkı kaldır.`;
    if (correctIndex >= input.options.length) return "Doğru cevabı seç.";
    if (over) return `Soru ${Math.round(size / 1024)} KB, sınır ${Math.round(DOC_LIMIT_BYTES / 1024)} KB. Görselleri küçült veya URL kullan.`;
    return "";
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validate();
    if (v) return setError(v);
    setError("");
    setBusy(true);
    try {
      await saveQuestion(input, initial?.id);
      router.push("/admin/sorular");
    } catch {
      setError("Kaydedilemedi. Yetkini ve bağlantını kontrol et.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <section className="card grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="cat">Konu</label>
          <select id="cat" className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="diff">Zorluk</label>
          <select id="diff" className="input" value={difficulty} onChange={(e) => setDifficulty(e.target.value as Difficulty)}>
            {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
          </select>
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="text-xl font-extrabold">Soru</h2>
        <div>
          <label className="label" htmlFor="text">Soru metni (görsel varsa boş bırakılabilir)</label>
          <textarea id="text" rows={3} className="input !py-3" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <ImageField label="Soru görseli" value={image} onChange={setImage} maxChars={QUESTION_IMAGE_CHARS} />
      </section>

      <section className="card space-y-4">
        <h2 className="text-xl font-extrabold">Şıklar ve doğru cevap</h2>
        {options.map((o, i) => (
          <fieldset key={i} className={`space-y-2 rounded-xl2 p-3 ring-2 ${correctIndex === i ? "bg-ok-soft ring-ok" : "ring-brand/10"}`}>
            <legend className="px-1 font-extrabold">{OPTION_LETTERS[i]} şıkkı</legend>
            <input
              className="input !min-h-[2.75rem] !text-base"
              placeholder="Şık metni (isteğe bağlı)"
              aria-label={`${OPTION_LETTERS[i]} şık metni`}
              value={o.text ?? ""}
              onChange={(e) => setOpt(i, { text: e.target.value })}
            />
            <ImageField label="Şık görseli" value={o.image} onChange={(v) => setOpt(i, { image: v })} maxChars={OPTION_IMAGE_CHARS} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex min-h-[2.75rem] items-center gap-2 font-bold">
                <input type="radio" name="correct" className="h-5 w-5" checked={correctIndex === i} onChange={() => setCorrectIndex(i)} />
                Doğru cevap bu
              </label>
              {options.length > 2 && <button type="button" onClick={() => removeOption(i)} className="font-bold text-bad underline">Şıkkı kaldır</button>}
            </div>
          </fieldset>
        ))}
        {options.length < 5 && <button type="button" onClick={addOption} className="btn btn-ghost">Şık ekle</button>}
      </section>

      <section className="card space-y-4">
        <h2 className="text-xl font-extrabold">Açıklama (isteğe bağlı)</h2>
        <textarea rows={3} aria-label="Açıklama metni" className="input !py-3" value={expText} onChange={(e) => setExpText(e.target.value)} />
        <ImageField label="Açıklama görseli" value={expImage} onChange={setExpImage} maxChars={QUESTION_IMAGE_CHARS} />
      </section>

      <section className="card space-y-3">
        <label className="flex min-h-[2.75rem] items-center gap-3 text-lg font-bold">
          <input type="checkbox" className="h-6 w-6" checked={active} onChange={(e) => setActive(e.target.checked)} />
          Aktif (öğrencilere gösterilir)
        </label>
        <div>
          <p className={`text-base font-bold ${over ? "text-bad" : "text-ink/70"}`}>
            Doküman boyutu: {Math.round(size / 1024)} KB / {Math.round(DOC_LIMIT_BYTES / 1024)} KB
          </p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-brand/10" aria-hidden>
            <div className={`h-full ${over ? "bg-bad" : size > DOC_LIMIT_BYTES * 0.8 ? "bg-sun" : "bg-ok"}`} style={{ width: `${Math.min(100, (size / DOC_LIMIT_BYTES) * 100)}%` }} />
          </div>
          {size > DOC_LIMIT_BYTES * 0.8 && !over && <p className="mt-1 text-sm font-semibold">Sınıra yaklaşıyorsun. Bazı görseller için URL kullanmayı düşün.</p>}
        </div>
        {error && <p role="alert" className="error-box">{error}</p>}
        <div className="flex flex-col gap-2 sm:flex-row">
          <button className="btn btn-primary" disabled={busy}>{busy ? "Kaydediliyor…" : initial ? "Değişiklikleri kaydet" : "Soruyu ekle"}</button>
          <Link href="/admin/sorular" className="btn btn-ghost">Vazgeç</Link>
        </div>
      </section>
    </form>
  );
}
