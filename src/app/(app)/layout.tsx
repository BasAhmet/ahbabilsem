"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { RequireProfile } from "@/components/guards/RequireProfile";
import { useAuth } from "@/context/AuthProvider";

function Header() {
  const { profile, isAdmin, signOut } = useAuth();
  return (
    <header className="sticky top-0 z-10 border-b-2 border-ink/10 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-black">BİLSEM Hazırlık</Link>
        <div className="flex items-center gap-3 text-sm font-bold">
          <span className="hidden text-ink-soft sm:inline">{profile?.studentName}</span>
          {isAdmin && <Link href="/admin" className="rounded-full bg-sun px-3 py-1.5">Yönetim</Link>}
          <button onClick={signOut} className="rounded-full px-3 py-1.5 text-ink-soft hover:bg-sky-soft">
            Çıkış
          </button>
        </div>
      </div>
    </header>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <RequireProfile>
      <Header />
      <main className="mx-auto w-full max-w-4xl px-4 py-6">{children}</main>
    </RequireProfile>
  );
}
