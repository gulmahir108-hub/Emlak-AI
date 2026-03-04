import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-12 bg-dark py-8 text-cream">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 md:flex-row md:items-center md:justify-between md:px-6">
        <div>
          <p className="font-[var(--font-playfair)] text-3xl font-semibold">EmlakAI</p>
          <p className="mt-2 text-sm text-cream/75">© 2026 EmlakAI - AI Destekli Gayrimenkul Platformu</p>
        </div>

        <nav className="flex flex-wrap gap-4 text-sm font-medium">
          <Link href="/search" className="transition hover:text-sand">
            Kampanyalar
          </Link>
          <Link href="/karsilastir" className="transition hover:text-sand">
            Kredi Karşılaştır
          </Link>
          <Link href="/yatirim" className="transition hover:text-sand">
            Yatırım Analizi
          </Link>
          <Link href={"/piyasa" as any} className="transition hover:text-sand">
            Piyasa Raporu
          </Link>
          <Link href={"/mahalle" as any} className="transition hover:text-sand">
            Mahalle Analizi
          </Link>
          <Link href={"/alarm" as any} className="transition hover:text-sand">
            🔔 Fiyat Alarmı
          </Link>
          <Link href="/business" className="transition hover:text-sand">
            İşletmeler İçin
          </Link>
          <Link href="/favorites" className="transition hover:text-sand">
            Favorilerim
          </Link>
          <Link href="/hakkinda" className="transition hover:text-sand">
            Hakkında
          </Link>
        </nav>
      </div>
    </footer>
  );
}
