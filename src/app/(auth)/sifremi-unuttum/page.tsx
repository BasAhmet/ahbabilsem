"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import { Alert, Button, Card, Field, Input } from "@/components/ui";

export default function SifremiUnuttumPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <h1 className="mb-1 text-2xl font-extrabold">Şifremi unuttum</h1>
      {sent ? (
        <div className="space-y-4">
          <p className="rounded-xl2 bg-mint-soft px-4 py-3 font-semibold">
            Bu adrese kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderdik. Gelen kutunu ve spam klasörünü kontrol et.
          </p>
          <Link href="/giris" className="block text-center font-semibold underline">Girişe dön</Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <Field label="E-posta">
            <Input type="email" autoComplete="email" required value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </Field>
          {error && <Alert>{error}</Alert>}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Gönderiliyor…" : "Sıfırlama bağlantısı gönder"}
          </Button>
          <Link href="/giris" className="block text-center font-semibold text-ink-soft underline">Girişe dön</Link>
        </form>
      )}
    </Card>
  );
}
