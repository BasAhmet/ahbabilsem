"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { createProfile, GRADES } from "@/lib/profile";
import { authErrorMessage } from "@/lib/auth-errors";
import AuthShell from "@/components/AuthShell";
import Spinner from "@/components/ui/Spinner";

export default function ProfilTamamlaPage() {
  const router = useRouter();
  const { user, profile, loading, refreshProfile, logout } = useAuth();
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState(GRADES[1]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/giris");
    else if (profile) router.replace("/");
  }, [loading, user, profile, router]);

  if (loading || !user || profile) return <Spinner />;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (studentName.trim().length < 2) return setError("Öğrenci adını yaz.");
    setBusy(true);
    try {
      await createProfile(user!.uid, studentName, grade);
      await refreshProfile();
      router.replace("/");
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Profilini tamamla" subtitle="Çalışmaya başlamadan önce öğrenci bilgilerini ekle.">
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
        {error && <p role="alert" className="error-box">{error}</p>}
        <button className="btn btn-primary" disabled={busy}>{busy ? "Kaydediliyor…" : "Kaydet ve başla"}</button>
      </form>
      <button onClick={logout} className="w-full text-center text-base font-semibold text-brand">Farklı hesapla giriş yap</button>
    </AuthShell>
  );
}
