"use client";

import { useState } from "react";
import { byteLength, compressImage, QUESTION_IMAGE_CHARS } from "@/lib/image";

interface Props {
  label: string;
  value?: string;
  onChange: (v: string | undefined) => void;
  maxChars?: number;
}

/**
 * Görsel alanı: (a) URL yapıştır (ücretsiz barındırma veya Storage URL'si),
 * (b) dosya yükle: tarayıcıda küçült, base64 olarak Firestore'da sakla.
 * Storage'a geçiş için yalnızca bu bileşendeki "dosya" kolu değişir (yol: bilsem/ önekli).
 */
export default function ImageField({ label, value, onChange, maxChars = QUESTION_IMAGE_CHARS }: Props) {
  const [mode, setMode] = useState<"url" | "file">(value?.startsWith("data:") ? "file" : "url");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const isData = !!value?.startsWith("data:");

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setError("");
    setBusy(true);
    try {
      onChange(await compressImage(f, maxChars));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function onUrl(v: string) {
    const t = v.trim();
    setError("");
    if (!t) return onChange(undefined);
    if (!/^https?:\/\//i.test(t)) setError("Adres http:// veya https:// ile başlamalı.");
    onChange(t);
  }

  return (
    <div className="space-y-2 rounded-xl border-2 border-dashed border-brand/20 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold">{label}</p>
        <div className="flex gap-1" role="group" aria-label={`${label} kaynağı`}>
          {(["url", "file"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`rounded-lg px-3 py-1.5 text-sm font-bold ${mode === m ? "bg-brand text-white" : "bg-brand-soft text-brand"}`}
            >
              {m === "url" ? "URL" : "Dosya"}
            </button>
          ))}
        </div>
      </div>

      {mode === "url" ? (
        <input
          className="input !min-h-[2.75rem] !text-base"
          placeholder="https://…"
          aria-label={`${label} adresi`}
          value={isData ? "" : value ?? ""}
          onChange={(e) => onUrl(e.target.value)}
        />
      ) : (
        <input type="file" accept="image/*" onChange={onFile} disabled={busy} aria-label={`${label} dosyası`} className="block w-full text-base" />
      )}

      {busy && <p className="text-sm font-semibold text-brand">Görsel küçültülüyor…</p>}
      {error && <p role="alert" className="text-sm font-bold text-bad">{error}</p>}
      {value && (
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Önizleme" className="h-20 w-20 rounded-lg bg-paper object-contain ring-1 ring-brand/15" />
          <div className="text-sm">
            <p className="font-semibold">{isData ? `Gömülü görsel, ${Math.round(byteLength(value) / 1024)} KB` : "Harici görsel (URL)"}</p>
            <button type="button" onClick={() => { setError(""); onChange(undefined); }} className="font-bold text-bad underline">Görseli kaldır</button>
          </div>
        </div>
      )}
    </div>
  );
}
