"use client";

import { useState } from "react";
import Link from "next/link";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/auth-errors";
import AuthShell from "@/components/AuthShell";

export default function SifremiUnuttumPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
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
    <AuthShell title="Şifreni sıfırla" subtitle="E-posta adresine bir sıfırlama bağlantısı göndereceğiz.">
      {sent ? (
        <p className="rounded-xl bg-ok-soft px-4 py-3 text-base font-semibold text-ok">
          Bağlantı gönderildi. Gelen kutunu (ve gerekirse gereksiz klasörünü) kontrol et.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">E-posta</label>
            <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {error && <p role="alert" className="error-box">{error}</p>}
          <button className="btn btn-primary" disabled={busy}>{busy ? "Gönderiliyor…" : "Bağlantı gönder"}</button>
        </form>
      )}
      <p className="pt-1 text-center text-base font-semibold text-brand"><Link href="/giris">Girişe dön</Link></p>
    </AuthShell>
  );
}
