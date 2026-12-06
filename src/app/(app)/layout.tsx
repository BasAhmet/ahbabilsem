"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthGate from "@/components/AuthGate";
import { useAuth } from "@/lib/auth-context";

const NAV = [
  { href: "/", label: "Ana sayfa" },
  { href: "/calisma", label: "Çalışma" },
  { href: "/deneme", label: "Deneme" },
  { href: "/yanlislarim", label: "Yanlışlarım" },
  { href: "/favoriler", label: "Favoriler" },
  { href: "/panelim", label: "Panelim" },
];

function Header() {
  const { profile, isAdmin, logout } = useAuth();
  const path = usePathname();
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  return (
    <header className="sticky top-0 z-10 bg-brand text-white">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 pt-3">
        <Link href="/" className="text-xl font-extrabold">BİLSEM Hazırlık</Link>
        <div className="flex items-center gap-3 text-base font-semibold">
          {isAdmin && <Link href="/admin" className="rounded-lg bg-sun px-3 py-1.5 text-ink">Yönetim</Link>}
          <span className="hidden sm:inline">{profile?.studentName}</span>
          <button onClick={logout} className="rounded-lg px-3 py-1.5 ring-2 ring-white/40">Çıkış</button>
        </div>
      </div>
      <nav aria-label="Ana menü" className="mx-auto max-w-3xl overflow-x-auto px-4 pb-2 pt-2">
        <ul className="flex gap-2 whitespace-nowrap">
          {NAV.map((n) => (
            <li key={n.href}>
              <Link
                href={n.href}
                aria-current={active(n.href) ? "page" : undefined}
                className={`block rounded-full px-4 py-2 text-base font-bold ${active(n.href) ? "bg-white text-brand" : "text-white/90 ring-1 ring-white/30"}`}
              >
                {n.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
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
