"use client";

import { useEffect, useState } from "react";
import { getCategories, getQuestions } from "@/lib/data";
import type { Category, Question } from "@/types";
import ExamForm from "@/components/admin/ExamForm";
import Spinner from "@/components/ui/Spinner";

export default function YeniDenemePage() {
  const [d, setD] = useState<{ cats: Category[]; qs: Question[] } | null>(null);
  useEffect(() => { Promise.all([getCategories(), getQuestions()]).then(([cats, qs]) => setD({ cats, qs })).catch(() => setD({ cats: [], qs: [] })); }, []);
  if (!d) return <Spinner />;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Yeni deneme</h1>
      <ExamForm cats={d.cats} questions={d.qs} />
    </div>
  );
}
