"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { getCategories, getExams, getQuestions } from "@/lib/data";
import type { Category, Exam, Question } from "@/types";
import ExamForm from "@/components/admin/ExamForm";
import Spinner from "@/components/ui/Spinner";

export default function DenemeDuzenlePage() {
  const { id } = useParams<{ id: string }>();
  const [d, setD] = useState<{ exam: Exam | null; cats: Category[]; qs: Question[] } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getExams(), getCategories(), getQuestions()])
      .then(([exams, cats, qs]) => setD({ exam: exams.find((e) => e.id === id) ?? null, cats, qs }))
      .catch(() => setError("Deneme yüklenemedi."));
  }, [id]);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!d) return <Spinner />;
  if (!d.exam) return <div className="card text-lg">Deneme bulunamadı. <Link href="/admin/denemeler" className="font-bold text-brand underline">Listeye dön</Link></div>;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Denemeyi düzenle</h1>
      <ExamForm initial={d.exam} cats={d.cats} questions={d.qs} />
    </div>
  );
}
