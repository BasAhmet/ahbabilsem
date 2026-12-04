"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { GoogleAuthProvider, createUserWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import { Alert, Button, Card, Field, Input } from "@/components/ui";

export default function KayitPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== password2) {
      setError("Şifreler aynı değil.");
      return;
    }
    setBusy(true);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      // Ardından profil yoksa /profil-tamamla ekranına yönlendirilir.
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
      <h1 className="mb-1 text-2xl font-extrabold">Kayıt ol</h1>
      <p className="mb-5 text-ink-soft">Hesabı ebeveyn açar. Öğrenci bilgilerini bir sonraki adımda gireceksin.</p>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="E-posta">
          <Input type="email" autoComplete="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Şifre" hint="En az 6 karakter">
          <Input type="password" autoComplete="new-password" required minLength={6} value={password}
            onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <Field label="Şifre (tekrar)">
          <Input type="password" autoComplete="new-password" required minLength={6} value={password2}
            onChange={(e) => setPassword2(e.target.value)} />
        </Field>
        {error && <Alert>{error}</Alert>}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? "Hesap açılıyor…" : "Hesap oluştur"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-sm text-ink-faint">
        <span className="h-px flex-1 bg-ink/10" /> veya <span className="h-px flex-1 bg-ink/10" />
      </div>
      <Button type="button" variant="secondary" className="w-full" onClick={onGoogle} disabled={busy}>
        Google ile devam et
      </Button>

      <p className="mt-6 text-center font-semibold">
        <Link href="/giris" className="text-ink underline">Zaten hesabın var mı? Giriş yap</Link>
      </p>
    </Card>
  );
}
