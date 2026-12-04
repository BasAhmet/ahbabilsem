"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import { Alert, Button, Card, Field, Input } from "@/components/ui";

export default function GirisPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      // Yönlendirmeyi (auth) layout'u yapar.
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  }

  async function onGoogle() {
    setError("");
    setBusy(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Card>
      <h1 className="mb-5 text-2xl font-extrabold">Giriş yap</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="E-posta">
          <Input type="email" autoComplete="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="ornek@mail.com" />
        </Field>
        <Field label="Şifre">
          <Input type="password" autoComplete="current-password" required value={password}
            onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Giriş yapılıyor…" : "Giriş yap"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-ink-faint">
        <span className="h-px flex-1 bg-ink/10" /> veya <span className="h-px flex-1 bg-ink/10" />
      </div>

      <Button type="button" variant="secondary" className="w-full" onClick={onGoogle} disabled={busy}>
        Google ile giriş yap
      </Button>

      <div className="mt-6 flex flex-col gap-2 text-center font-semibold">
        <Link href="/sifremi-unuttum" className="text-ink-soft underline">Şifremi unuttum</Link>
        <Link href="/kayit" className="text-ink underline">Hesabın yok mu? Kayıt ol</Link>
      </div>
    </Card>
  );
}
