"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { createProfile, GRADES } from "@/lib/profile";
import { authErrorMessage } from "@/lib/auth-errors";
import { useAuth } from "@/lib/auth-context";
import AuthShell from "@/components/AuthShell";
import GoogleButton from "@/components/GoogleButton";

export default function KayitPage() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState(GRADES[1]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (studentName.trim().length < 2) return setError("Öğrenci adını yaz.");
    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await createProfile(cred.user.uid, studentName, grade);
      await refreshProfile();
      router.replace("/");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Hadi başlayalım" subtitle="Ebeveyn hesabı oluştur, öğrenci bilgilerini ekle.">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="name">Öğrenci adı</label>
          <input id="name" required className="input" value={studentName} onChange={(e) => setStudentName(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="grade">Sınıf</label>
          <select id="grade" className="input" value={grade} onChange={(e) => setGrade(e.target.value)}>
            {GRADES.map((g) => <option key={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="email">E-posta</label>
          <input id="email" type="email" autoComplete="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="password">Şifre (en az 6 karakter)</label>
          <input id="password" type="password" autoComplete="new-password" minLength={6} required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {error && <p role="alert" className="error-box">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Hesap oluşturuluyor…" : "Kayıt ol"}</button>
      </form>
      <GoogleButton onError={setError} onDone={() => router.replace("/")} />
      <p className="pt-1 text-center text-base font-semibold text-brand"><Link href="/giris">Zaten hesabın var mı? Giriş yap</Link></p>
    </AuthShell>
  );
}
