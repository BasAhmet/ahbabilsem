"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchAllProfiles, type ProfileRow } from "@/lib/admin";
import Spinner from "@/components/ui/Spinner";

export default function KullanicilarPage() {
  const [rows, setRows] = useState<ProfileRow[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => { fetchAllProfiles().then(setRows).catch(() => setError("Kullanıcılar yüklenemedi.")); }, []);

  if (error) return <p role="alert" className="error-box">{error}</p>;
  if (!rows) return <Spinner />;

  const list = rows.filter((r) => !search || r.studentName.toLocaleLowerCase("tr").includes(search.toLocaleLowerCase("tr")) || r.uid.includes(search));

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Kullanıcılar <span className="text-xl text-ink/60">({rows.length})</span></h1>
      <p className="text-base text-ink/70">Yalnızca bu uygulamada profil oluşturmuş öğrenciler listelenir.</p>
      <input className="input" placeholder="Ada veya kullanıcı kimliğine göre ara" aria-label="Ara" value={search} onChange={(e) => setSearch(e.target.value)} />
      {list.length === 0 ? (
        <div className="card text-lg">Kullanıcı bulunamadı.</div>
      ) : (
        <ul className="space-y-3">
          {list.map((r) => (
            <li key={r.uid}>
              <Link href={`/admin/kullanicilar/${r.uid}`} className="card flex flex-wrap items-center justify-between gap-2 transition active:scale-[0.98]">
                <span>
                  <span className="block text-xl font-extrabold">{r.studentName || "(adsız)"} {r.role === "admin" && <span className="ml-1 rounded-full bg-sun px-2 py-0.5 align-middle text-sm">Yönetici</span>}</span>
                  <span className="text-base text-ink/70">{r.grade}, seri {r.streak} gün{r.lastStudyDate && `, son çalışma ${r.lastStudyDate}`}</span>
                </span>
                <span className="font-bold text-brand">İstatistik</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
