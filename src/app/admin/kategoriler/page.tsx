"use client";

import { useEffect, useState } from "react";
import { getAllQuestions, getCategories } from "@/lib/data";
import { deleteCategory, saveCategory } from "@/lib/admin";
import type { Category } from "@/types";
import Spinner from "@/components/ui/Spinner";

const PALETTE = ["#2F3592", "#FFC83D", "#1FA67A", "#E5484D", "#7C4DFF", "#00A3D7", "#F28C28", "#6B7280"];

export default function KategorilerPage() {
  const [cats, setCats] = useState<Category[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [name, setName] = useState("");
  const [order, setOrder] = useState("1");
  const [color, setColor] = useState(PALETTE[0]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([getCategories(), getAllQuestions()])
      .then(([c, qs]) => {
        const n: Record<string, number> = {};
        qs.forEach((q) => (n[q.categoryId] = (n[q.categoryId] ?? 0) + 1));
        setCounts(n);
        setCats(c);
      })
      .catch(() => setError("Kategoriler yüklenemedi."));
  }, []);

  function open(c: Category | "new") {
    setError("");
    setEditing(c);
    if (c === "new") {
      setName("");
      setOrder(String((cats?.reduce((m, x) => Math.max(m, x.order), 0) ?? 0) + 1));
      setColor(PALETTE[(cats?.length ?? 0) % PALETTE.length]);
    } else {
      setName(c.name);
      setOrder(String(c.order));
      setColor(c.color);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2) return setError("Konu adını yaz.");
    setError("");
    setBusy(true);
    try {
      const saved = await saveCategory({ name, order: Number(order) || 0, color }, editing && editing !== "new" ? editing.id : undefined);
      setCats((cur) => [...(cur ?? []).filter((x) => x.id !== saved.id), saved].sort((a, b) => a.order - b.order));
      setEditing(null);
    } catch {
      setError("Kaydedilemedi. Yetkini ve bağlantını kontrol et.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(c: Category) {
    if ((counts[c.id] ?? 0) > 0) return setError(`"${c.name}" konusunda ${counts[c.id]} soru var. Önce soruları başka konuya taşı veya sil.`);
    if (!window.confirm(`"${c.name}" konusu silinsin mi?`)) return;
    try {
      await deleteCategory(c.id);
      setCats((cur) => cur && cur.filter((x) => x.id !== c.id));
      setError("");
    } catch {
      setError("Konu silinemedi.");
    }
  }

  if (!cats) return error ? <p role="alert" className="error-box">{error}</p> : <Spinner />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Kategoriler</h1>
        {!editing && <button className="btn btn-primary" onClick={() => open("new")}>Yeni konu</button>}
      </div>
      {error && <p role="alert" className="error-box">{error}</p>}

      {editing && (
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="text-xl font-extrabold">{editing === "new" ? "Yeni konu" : "Konuyu düzenle"}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="cname">Konu adı</label>
              <input id="cname" className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="corder">Sıra</label>
              <input id="corder" type="number" inputMode="numeric" className="input" value={order} onChange={(e) => setOrder(e.target.value)} />
            </div>
          </div>
          <div>
            <p className="label">Renk</p>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Renk seçimi">
              {PALETTE.map((p) => (
                <button key={p} type="button" onClick={() => setColor(p)} aria-label={`Renk ${p}`} aria-pressed={color === p}
                  className={`h-11 w-11 rounded-full ring-4 ${color === p ? "ring-ink" : "ring-transparent"}`} style={{ background: p }} />
              ))}
              <input type="color" aria-label="Özel renk" value={color} onChange={(e) => setColor(e.target.value)} className="h-11 w-14 rounded-lg" />
            </div>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <button className="btn btn-primary" disabled={busy}>{busy ? "Kaydediliyor…" : "Kaydet"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setEditing(null)}>Vazgeç</button>
          </div>
        </form>
      )}

      {cats.length === 0 ? (
        <div className="card text-lg">Henüz konu yok. İlk konuyu ekle.</div>
      ) : (
        <ul className="space-y-3">
          {cats.map((c) => (
            <li key={c.id} className="card flex flex-wrap items-center gap-3">
              <span className="h-10 w-3 rounded-full" style={{ background: c.color }} aria-hidden />
              <span className="flex-1">
                <span className="block text-xl font-extrabold">{c.name}</span>
                <span className="text-base text-ink/70">Sıra {c.order}, {counts[c.id] ?? 0} soru</span>
              </span>
              <button onClick={() => open(c)} className="btn btn-ghost !min-h-[2.75rem] !px-4 !text-base">Düzenle</button>
              <button onClick={() => remove(c)} className="btn !min-h-[2.75rem] !px-4 !text-base bg-bad-soft text-bad">Sil</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
