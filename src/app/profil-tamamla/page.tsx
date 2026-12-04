"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import { createProfile } from "@/services/users";
import { authErrorMessage } from "@/lib/authErrors";
import { FullScreenLoader } from "@/components/guards/FullScreenLoader";
import { ProfileErrorScreen } from "@/components/guards/ProfileErrorScreen";
import { Alert, Button, Card, Field, Input, Select } from "@/components/ui";

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8];

export default function ProfilTamamlaPage() {
  const { user, profile, loading, profileError, refreshProfile, signOut } = useAuth();
  const router = useRouter();
  const [studentName, setStudentName] = useState("");
  const [grade, setGrade] = useState("2");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading || profileError) return;
    if (!user) router.replace("/giris");
    else if (profile) router.replace("/");
  }, [loading, user, profile, profileError, router]);

  if (!loading && user && profileError) return <ProfileErrorScreen />;
  if (loading || !user || profile) return <FullScreenLoader />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError("");
    if (studentName.trim().length < 2) {
      setError("Öğrenci adını yaz (en az 2 harf).");
      return;
    }
    setBusy(true);
    try {
      await createProfile(user.uid, {
        parentEmail: user.email ?? "",
        studentName,
        grade: Number(grade),
      });
      await refreshProfile();
      router.replace("/");
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-5 py-10">
      <h1 className="text-3xl font-black">Profilini tamamla</h1>
      <p className="mb-6 mt-1 text-lg text-ink-soft">
        Çalışmaya başlamadan önce öğrenci bilgilerini gir.
      </p>
      <Card>
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Öğrencinin adı">
            <Input required maxLength={60} value={studentName}
              onChange={(e) => setStudentName(e.target.value)} placeholder="Örn. Elif" />
          </Field>
          <Field label="Sınıfı">
            <Select value={grade} onChange={(e) => setGrade(e.target.value)}>
              {GRADES.map((g) => (
                <option key={g} value={g}>{g}. sınıf</option>
              ))}
            </Select>
          </Field>
          {error && <Alert>{error}</Alert>}
          <Button type="submit" className="w-full" disabled={busy}>
            {busy ? "Kaydediliyor…" : "Kaydet ve başla"}
          </Button>
        </form>
      </Card>
      <p className="mt-6 text-center">
        <button onClick={signOut} className="font-semibold text-ink-soft underline">
          Çıkış yap ({user.email})
        </button>
      </p>
    </main>
  );
}
