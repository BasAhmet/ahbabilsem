"use client";

import Link from "next/link";
import AuthGate from "@/components/AuthGate";
import { useAuth } from "@/lib/auth-context";

function Header() {
  const { profile, isAdmin, logout } = useAuth();
  return (
    <header className="sticky top-0 z-10 bg-brand text-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-xl font-extrabold">BİLSEM Hazırlık</Link>
        <div className="flex items-center gap-3 text-base font-semibold">
          {isAdmin && <Link href="/admin" className="rounded-lg bg-sun px-3 py-1.5 text-ink">Yönetim</Link>}
          <span className="hidden sm:inline">{profile?.studentName}</span>
          <button onClick={logout} className="rounded-lg px-3 py-1.5 ring-2 ring-white/40">Çıkış</button>
        </div>
      </div>
    </header>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-6">{children}</main>
    </AuthGate>
  );
}
