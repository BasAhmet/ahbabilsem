"use client";

import Link from "next/link";
import AuthGate from "@/components/AuthGate";

// Üç katman: middleware (sunucu) + AuthGate adminOnly (istemci) + Firestore kuralları.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGate adminOnly>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-xl font-extrabold">Yönetim paneli</span>
          <Link href="/" className="rounded-lg px-3 py-1.5 font-semibold ring-2 ring-white/40">Uygulamaya dön</Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </AuthGate>
  );
}
