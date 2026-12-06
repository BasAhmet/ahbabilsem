"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCategories } from "@/lib/data";
import type { Category } from "@/types";
import QuestionForm from "@/components/admin/QuestionForm";
import Spinner from "@/components/ui/Spinner";

export default function YeniSoruPage() {
  const [cats, setCats] = useState<Category[] | null>(null);
  useEffect(() => { getCategories().then(setCats).catch(() => setCats([])); }, []);
  if (!cats) return <Spinner />;
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Yeni soru</h1>
      {cats.length === 0 ? (
        <div className="card text-lg">Soru eklemeden önce bir konu oluşturmalısın. <Link href="/admin/kategoriler" className="font-bold text-brand underline">Konu ekle</Link></div>
      ) : (
        <QuestionForm cats={cats} />
      )}
    </div>
  );
}
