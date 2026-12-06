"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AuthGate from "@/components/AuthGate";

const NAV = [
  { href: "/admin", label: "Özet" },
  { href: "/admin/sorular", label: "Sorular" },
  { href: "/admin/kategoriler", label: "Kategoriler" },
  { href: "/admin/denemeler", label: "Denemeler" },
  { href: "/admin/iceri-aktar", label: "İçe/Dışa aktar" },
  { href: "/admin/kullanicilar", label: "Kullanıcılar" },
  { href: "/admin/istatistikler", label: "İstatistikler" },
];

// Üç katman: middleware (sunucu) + AuthGate adminOnly (istemci) + Firestore kuralları.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <AuthGate adminOnly>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 pt-3">
          <span className="text-xl font-extrabold">Yönetim paneli</span>
          <Link href="/" className="rounded-lg px-3 py-1.5 font-semibold ring-2 ring-white/40">Uygulamaya dön</Link>
        </div>
        <nav aria-label="Yönetim menüsü" className="mx-auto max-w-5xl overflow-x-auto px-4 pb-2 pt-2">
          <ul className="flex gap-2 whitespace-nowrap">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={active(n.href) ? "page" : undefined}
                  className={`block rounded-full px-4 py-2 text-base font-bold ${active(n.href) ? "bg-white text-ink" : "text-white/90 ring-1 ring-white/30"}`}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </AuthGate>
  );
}
