"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllQuestions, getCategories } from "@/lib/data";
import { deleteQuestion, deleteQuestions, setQuestionActive } from "@/lib/admin";
import { DIFFICULTY_LABEL, type Category, type Difficulty, type Question } from "@/types";
import QuestionPreview from "@/components/admin/QuestionPreview";
import Spinner from "@/components/ui/Spinner";

const norm = (s: string) => s.toLocaleLowerCase("tr");

export default function SorularPage() {
  const [qs, setQs] = useState<Question[] | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [fCat, setFCat] = useState("");
  const [fDiff, setFDiff] = useState("");
  const [fStatus, setFStatus] = useState("");
  const [limit, setLimit] = useState(20);

  useEffect(() => {
    Promise.all([getAllQuestions(), getCategories()])
      .then(([q, c]) => { setQs(q); setCats(c); })
      .catch(() => setError("Sorular yüklenemedi."));
  }, []);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!qs) return <Spinner />;

  const catName = (id: string) => cats.find((c) => c.id === id)?.name ?? "Silinmiş konu";
  const filtered = qs.filter(
    (q) =>
      (!fCat || q.categoryId === fCat) &&
      (!fDiff || q.difficulty === fDiff) &&
      (!fStatus || (fStatus === "aktif") === q.active) &&
      (!search || norm(q.text ?? "").includes(norm(search)) || norm(q.explanation?.text ?? "").includes(norm(search)))
  );

  async function toggle(q: Question) {
    try {
      await setQuestionActive(q, !q.active);
      setQs((cur) => cur && cur.map((x) => (x.id === q.id ? { ...x, active: !q.active } : x)));
    } catch {
      setError("Durum değiştirilemedi.");
    }
  }

  const filtering = !!(search || fCat || fDiff || fStatus);
  async function removeFiltered() {
    if (!window.confirm(`Filtreye uyan ${filtered.length} soru kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`)) return;
    try {
      await deleteQuestions(filtered.map((q) => q.id));
      const gone = new Set(filtered.map((q) => q.id));
      setQs((cur) => cur && cur.filter((x) => !gone.has(x.id)));
    } catch {
      setError("Sorular silinemedi.");
    }
  }

  async function remove(q: Question) {
    if (!window.confirm("Bu soru silinsin mi? Bu işlem geri alınamaz.")) return;
    try {
      await deleteQuestion(q.id);
      setQs((cur) => cur && cur.filter((x) => x.id !== q.id));
    } catch {
      setError("Soru silinemedi.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Sorular <span className="text-xl text-ink/60">({filtered.length}/{qs.length})</span></h1>
        <Link href="/admin/sorular/yeni" className="btn btn-primary">Yeni soru</Link>
      </div>

      <div className="card grid gap-2 sm:grid-cols-4">
        <input className="input !min-h-[2.75rem] !text-base sm:col-span-4" placeholder="Soru veya açıklama metninde ara" aria-label="Ara" value={search} onChange={(e) => { setSearch(e.target.value); setLimit(20); }} />
        <select className="input !min-h-[2.75rem] !text-base" aria-label="Konu filtresi" value={fCat} onChange={(e) => { setFCat(e.target.value); setLimit(20); }}>
          <option value="">Tüm konular</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input !min-h-[2.75rem] !text-base" aria-label="Zorluk filtresi" value={fDiff} onChange={(e) => { setFDiff(e.target.value); setLimit(20); }}>
          <option value="">Tüm zorluklar</option>
          {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => <option key={d} value={d}>{DIFFICULTY_LABEL[d]}</option>)}
        </select>
        <select className="input !min-h-[2.75rem] !text-base" aria-label="Durum filtresi" value={fStatus} onChange={(e) => { setFStatus(e.target.value); setLimit(20); }}>
          <option value="">Aktif ve pasif</option>
          <option value="aktif">Yalnızca aktif</option>
          <option value="pasif">Yalnızca pasif</option>
        </select>
      </div>

      {filtering && filtered.length > 0 && (
        <button onClick={removeFiltered} className="btn !min-h-[2.75rem] !px-4 !text-base bg-bad-soft text-bad">
          Filtrelenen {filtered.length} soruyu sil
        </button>
      )}

      {filtered.length === 0 ? (
        <div className="card text-lg">{qs.length === 0 ? "Henüz soru yok. İlk soruyu ekle." : "Filtreye uyan soru yok."}</div>
      ) : (
        <ul className="space-y-3">
          {filtered.slice(0, limit).map((q) => (
            <li key={q.id} className={`card space-y-3 ${q.active ? "" : "opacity-70"}`}>
              <QuestionPreview q={q} />
              <p className="text-sm font-semibold text-ink/70">
                {catName(q.categoryId)}, {DIFFICULTY_LABEL[q.difficulty]}, {q.options.length} şık{!q.active && ", pasif"}
              </p>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/sorular/${q.id}`} className="btn btn-ghost !min-h-[2.75rem] !px-4 !text-base">Düzenle</Link>
                <button onClick={() => toggle(q)} className="btn btn-ghost !min-h-[2.75rem] !px-4 !text-base">{q.active ? "Pasif yap" : "Aktif yap"}</button>
                <button onClick={() => remove(q)} className="btn !min-h-[2.75rem] !px-4 !text-base bg-bad-soft text-bad">Sil</button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {filtered.length > limit && <button className="btn btn-ghost" onClick={() => setLimit((l) => l + 20)}>Daha fazla göster</button>}
    </div>
  );
}
