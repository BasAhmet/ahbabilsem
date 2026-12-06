"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCategories, getExams } from "@/lib/data";
import { deleteExam, setExamPublished } from "@/lib/admin";
import { DIFFICULTY_LABEL, type Category, type Exam } from "@/types";
import Spinner from "@/components/ui/Spinner";

export default function DenemelerPage() {
  const [exams, setExams] = useState<Exam[] | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getExams(), getCategories()])
      .then(([e, c]) => { setExams(e); setCats(c); })
      .catch(() => setError("Denemeler yüklenemedi."));
  }, []);

  if (!exams) return error ? <p role="alert" className="error-box">{error}</p> : <Spinner />;

  function describe(e: Exam) {
    if (e.questionIds?.length) return `${e.questionIds.length} seçili soru`;
    if (e.rule) {
      const c = cats.find((x) => x.id === e.rule?.categoryId)?.name ?? "Tüm konular";
      return `Kural: ${e.rule.count} soru, ${c}${e.rule.difficulty ? `, ${DIFFICULTY_LABEL[e.rule.difficulty]}` : ""}`;
    }
    return "Soru tanımlı değil";
  }

  async function toggle(e: Exam) {
    try {
      await setExamPublished(e, !e.published);
      setExams((cur) => cur && cur.map((x) => (x.id === e.id ? { ...x, published: !e.published } : x)));
    } catch {
      setError("Durum değiştirilemedi.");
    }
  }

  async function remove(e: Exam) {
    if (!window.confirm(`"${e.title}" denemesi silinsin mi?`)) return;
    try {
      await deleteExam(e.id);
      setExams((cur) => cur && cur.filter((x) => x.id !== e.id));
    } catch {
      setError("Deneme silinemedi.");
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Denemeler</h1>
        <Link href="/admin/denemeler/yeni" className="btn btn-primary">Yeni deneme</Link>
      </div>
      {error && <p role="alert" className="error-box">{error}</p>}
      {exams.length === 0 ? (
        <div className="card text-lg">Henüz deneme yok.</div>
      ) : (
        <ul className="space-y-3">
          {exams.map((e) => (
            <li key={e.id} className="card space-y-3">
              <div>
                <p className="text-xl font-extrabold">{e.title} <span className={`ml-2 rounded-full px-3 py-0.5 align-middle text-sm font-bold ${e.published ? "bg-ok-soft text-ok" : "bg-brand-soft text-brand"}`}>{e.published ? "Yayında" : "Gizli"}</span></p>
                <p className="text-base text-ink/70">{describe(e)}, {e.durationMin > 0 ? `${e.durationMin} dakika` : "süresiz"}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href={`/admin/denemeler/${e.id}`} className="btn btn-ghost !min-h-[2.75rem] !px-4 !text-base">Düzenle</Link>
                <button onClick={() => toggle(e)} className="btn btn-ghost !min-h-[2.75rem] !px-4 !text-base">{e.published ? "Gizle" : "Yayınla"}</button>
                <button onClick={() => remove(e)} className="btn !min-h-[2.75rem] !px-4 !text-base bg-bad-soft text-bad">Sil</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
