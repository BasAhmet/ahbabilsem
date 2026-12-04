"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { RequireAdmin } from "@/components/guards/RequireAdmin";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAdmin>
      <header className="border-b-2 border-ink/10 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <span className="text-xl font-black">Yönetim paneli</span>
          <Link href="/" className="font-bold underline">Uygulamaya dön</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl px-4 py-6">{children}</main>
    </RequireAdmin>
  );
}
