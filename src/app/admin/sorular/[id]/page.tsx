"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getAllQuestions, getCategories } from "@/lib/data";
import type { Category, Question } from "@/types";
import QuestionForm from "@/components/admin/QuestionForm";
import Spinner from "@/components/ui/Spinner";

export default function SoruDuzenlePage() {
  const { id } = useParams<{ id: string }>();
  const [state, setState] = useState<{ q: Question | null; cats: Category[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getAllQuestions(), getCategories()])
      .then(([qs, cats]) => setState({ q: qs.find((x) => x.id === id) ?? null, cats }))
      .catch(() => setError("Soru yüklenemedi."));
  }, [id]);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!state) return <Spinner />;
  if (!state.q) return <div className="card text-lg">Soru bulunamadı. <Link href="/admin/sorular" className="font-bold text-brand underline">Listeye dön</Link></div>;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Soruyu düzenle</h1>
      <QuestionForm initial={state.q} cats={state.cats} />
    </div>
  );
}
