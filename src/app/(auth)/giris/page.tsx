"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/auth-errors";
import AuthShell from "@/components/AuthShell";
import GoogleButton from "@/components/GoogleButton";

function GirisForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Yönlendirmeyi AuthGate yapar (profil varsa ana sayfa, yoksa profil-tamamla).
  const done = () => router.replace(next && next.startsWith("/") ? next : "/");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      done();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Tekrar hoş geldin" subtitle="Çalışmaya devam etmek için giriş yap.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">E-posta</label>
          <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Şifre</label>
          <input id="password" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p role="alert" className="error-box">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Giriş yapılıyor…" : "Giriş yap"}</button>
      </form>
      <GoogleButton onError={setError} onDone={done} />
      <div className="flex flex-col gap-2 pt-1 text-center text-base font-semibold text-brand">
        <Link href="/sifremi-unuttum">Şifremi unuttum</Link>
        <Link href="/kayit">Hesabın yok mu? Kayıt ol</Link>
      </div>
    </AuthShell>
  );
}

export default function GirisPage() {
  return <Suspense><GirisForm /></Suspense>;
}
