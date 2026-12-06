"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DIFFICULTY_LABEL, type Category, type Difficulty, type Exam, type Question } from "@/types";
import { saveExam } from "@/lib/admin";
import QuestionPreview from "./QuestionPreview";

const norm = (s: string) => s.toLocaleLowerCase("tr");

export default function ExamForm({ initial, cats, questions }: { initial?: Exam; cats: Category[]; questions: Question[] }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [duration, setDuration] = useState(String(initial?.durationMin ?? 20));
  const [published, setPublished] = useState(initial?.published ?? false);
  const [mode, setMode] = useState<"select" | "rule">(initial?.rule && !initial.questionIds?.length ? "rule" : "select");
  const valid = useMemo(() => new Set(questions.map((q) => q.id)), [questions]);
  const [ids, setIds] = useState<string[]>((initial?.questionIds ?? []).filter((id) => valid.has(id)));
  const [ruleCat, setRuleCat] = useState(initial?.rule?.categoryId ?? "");
  const [ruleDiff, setRuleDiff] = useState<Difficulty | "">(initial?.rule?.difficulty ?? "");
  const [ruleCount, setRuleCount] = useState(String(initial?.rule?.count ?? 10));
  const [fCat, setFCat] = useState("");
  const [fDiff, setFDiff] = useState("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(30);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const filtered = questions.filter(
    (q) => (!fCat || q.categoryId === fCat) && (!fDiff || q.difficulty === fDiff) && (!search || norm(q.text ?? "").includes(norm(search)))
  );
  const poolSize = questions.filter((q) => (!ruleCat || q.categoryId === ruleCat) && (!ruleDiff || q.difficulty === ruleDiff)).length;
  const catName = (id: string) => cats.find((c) => c.id === id)?.name ?? "";
  const toggle = (id: string) => setIds((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const dur = Math.max(0, Math.round(Number(duration) || 0));
    const count = Math.round(Number(ruleCount) || 0);
    if (title.trim().length < 2) return setError("Deneme adını yaz.");
    if (mode === "select" && ids.length === 0) return setError("En az bir soru seç.");
    if (mode === "rule" && (count < 1 || poolSize === 0)) return setError("Kurala uyan soru yok veya soru sayısı geçersiz.");
    setError("");
    setBusy(true);
    try {
      await saveExam(
        {
          title,
          durationMin: dur,
          published,
          questionIds: mode === "select" ? ids : undefined,
          rule: mode === "rule" ? { categoryId: ruleCat || undefined, difficulty: ruleDiff || undefined, count } : undefined,
        },
        initial?.id
      );
      router.push("/admin/denemeler");
    } catch {
      setError("Kaydedilemedi. Yetkini ve bağlantını kontrol et.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <section className="card grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">Deneme adı</label>
          <input id="title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="dur">Süre (dakika, 0 = süresiz)</label>
          <input id="dur" type="number" min={0} inputMode="numeric" className="input" value={duration} onChange={(e) => setDuration(e.target.value)} />
        </div>
        <label className="flex min-h-[3.25rem] items-center gap-3 self-end text-lg font-bold">
          <input type="checkbox" className="h-6 w-6" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Yayınla (öğrenciler görsün)
        </label>
      </section>

      <section className="card space-y-4">
        <div className="flex gap-2" role="group" aria-label="Soru belirleme yöntemi">
          {([["select", "Soru seçerek"], ["rule", "Kural ile (rastgele)"]] as const).map(([m, label]) => (
            <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m}
              className={`min-h-[3rem] flex-1 rounded-xl2 px-3 text-lg font-bold ring-2 ${mode === m ? "bg-brand text-white ring-brand" : "bg-white ring-brand/15"}`}>
              {label}
            </button>
          ))}
        </div>

        {mode === "rule" ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="rc">Konu</label>
              <select id="rc" className="input" value={ruleCat} onChange={(e) => setRuleCat(e.target.value)}>
                <option value="">Tüm konular</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="rd">Zorluk</label>
              <select id="rd" className="input" value={ruleDiff} onChange={(e) => setRuleDiff(e.target.value as Difficulty | "")}>
                <option value="">Tümü</option>
                {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="rn">Soru sayısı</label>
              <input id="rn" type="number" min={1} inputMode="numeric" className="input" value={ruleCount} onChange={(e) => setRuleCount(e.target.value)} />
            </div>
            <p className="text-base font-semibold sm:col-span-3">Kurala uyan {poolSize} aktif soru var. Her çözümde sorular yeniden rastgele seçilir.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-lg font-bold">{ids.length} soru seçildi {ids.length > 0 && <button type="button" onClick={() => setIds([])} className="ml-2 text-base text-bad underline">Temizle</button>}</p>
            <div className="grid gap-2 sm:grid-cols-3">
              <input className="input !min-h-[2.75rem] !text-base" placeholder="Soru metninde ara" aria-label="Ara" value={search} onChange={(e) => { setSearch(e.target.value); setLimit(30); }} />
              <select className="input !min-h-[2.75rem] !text-base" aria-label="Konu filtresi" value={fCat} onChange={(e) => { setFCat(e.target.value); setLimit(30); }}>
                <option value="">Tüm konular</option>
                {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <select className="input !min-h-[2.75rem] !text-base" aria-label="Zorluk filtresi" value={fDiff} onChange={(e) => { setFDiff(e.target.value); setLimit(30); }}>
                <option value="">Tüm zorluklar</option>
                {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
              </select>
            </div>
            <ul className="divide-y divide-brand/10 rounded-xl ring-1 ring-brand/10">
              {filtered.slice(0, limit).map((q) => (
                <li key={q.id}>
                  <label className="flex min-h-[3.5rem] cursor-pointer items-center gap-3 p-3">
                    <input type="checkbox" className="h-6 w-6 shrink-0" checked={ids.includes(q.id)} onChange={() => toggle(q.id)} />
                    <span className="flex-1"><QuestionPreview q={q} /></span>
                    <span className="shrink-0 text-sm font-semibold text-ink/60">{catName(q.categoryId)}, {DIFFICULTY_LABEL[q.difficulty]}</span>
                  </label>
                </li>
              ))}
              {filtered.length === 0 && <li className="p-4 text-lg">Eşleşen soru yok.</li>}
            </ul>
            {filtered.length > limit && <button type="button" className="btn btn-ghost" onClick={() => setLimit((l) => l + 30)}>Daha fazla göster</button>}
          </div>
        )}
      </section>

      {error && <p role="alert" className="error-box">{error}</p>}
      <div className="flex flex-col gap-2 sm:flex-row">
        <button className="btn btn-primary" disabled={busy}>{busy ? "Kaydediliyor…" : initial ? "Değişiklikleri kaydet" : "Denemeyi oluştur"}</button>
        <Link href="/admin/denemeler" className="btn btn-ghost">Vazgeç</Link>
      </div>
    </form>
  );
}
