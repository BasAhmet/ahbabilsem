import Link from "next/link";

const items = [
  { href: "/admin/sorular", title: "Sorular", text: "Soru ekle, düzenle, ara, aktif/pasif yap." },
  { href: "/admin/kategoriler", title: "Kategoriler", text: "Konuları ekle, düzenle, sırala." },
  { href: "/admin/denemeler", title: "Denemeler", text: "Deneme oluştur, yayınla veya gizle." },
  { href: "/admin/iceri-aktar", title: "İçe/Dışa aktar", text: "Soruları JSON veya CSV ile toplu yükle ya da indir." },
  { href: "/admin/kullanicilar", title: "Kullanıcılar", text: "Öğrenci profilleri ve her birinin istatistiği." },
  { href: "/admin/istatistikler", title: "İstatistikler", text: "En çok yanlış yapılan sorular, hatalı cevap anahtarı tespiti." },
];

export default function AdminHome() {
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Yönetim paneli</h1>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="card block h-full transition active:scale-[0.98]">
              <span className="block text-2xl font-extrabold">{i.title}</span>
              <span className="text-lg text-ink/70">{i.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
