"use client";

import Link from "next/link";

const cityData = [
  { city: "İstanbul", avgSqm: 85000, min: 4200000, max: 22000000, growth: 42, rentalYield: 3.8 },
  { city: "Ankara", avgSqm: 45000, min: 2500000, max: 9500000, growth: 38, rentalYield: 4.2 },
  { city: "İzmir", avgSqm: 62000, min: 4200000, max: 14000000, growth: 40, rentalYield: 3.9 },
  { city: "Bursa", avgSqm: 38000, min: 3200000, max: 5500000, growth: 35, rentalYield: 4.5 },
  { city: "Antalya", avgSqm: 55000, min: 3800000, max: 13000000, growth: 45, rentalYield: 4.1 },
  { city: "Kocaeli", avgSqm: 32000, min: 2800000, max: 6000000, growth: 33, rentalYield: 4.8 },
  { city: "Eskişehir", avgSqm: 22000, min: 1800000, max: 4000000, growth: 28, rentalYield: 5.2 }
];

const istanbulTrend = [
  { year: 2021, avgSqm: 12000, growth: 28 },
  { year: 2022, avgSqm: 28000, growth: 133 },
  { year: 2023, avgSqm: 48000, growth: 71 },
  { year: 2024, avgSqm: 65000, growth: 35 },
  { year: 2025, avgSqm: 75000, growth: 15 },
  { year: 2026, avgSqm: 85000, growth: 13 }
];

const insightCards = [
  {
    icon: "💡",
    title: "En İyi Yatırım Şehri 2026",
    text: "Eskişehir ve Kocaeli, düşük fiyat + yüksek kira getirisiyle öne çıkıyor"
  },
  {
    icon: "📊",
    title: "Fiyat Baskısı",
    text: "İstanbul'da arz kısıtlı, fiyatlar yükselmeye devam edecek"
  },
  {
    icon: "🎯",
    title: "Alım Zamanı",
    text: "Faiz oranlarının düşüşüyle 2026 alım için uygun dönem"
  }
];

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("tr-TR").format(value);
}

export default function PiyasaRaporuPage() {
  const bestYield = Math.max(...cityData.map((item) => item.rentalYield));
  const highestGrowth = Math.max(...cityData.map((item) => item.growth));

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-16 md:px-6">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">✦ Piyasa Raporu</p>
        <h1 className="mt-3 font-[var(--font-playfair)] text-4xl text-dark md:text-5xl">
          Türkiye Gayrimenkul Piyasası 2026
        </h1>
        <p className="mt-3 max-w-3xl text-dark/80">Güncel fiyat trendleri, m² ortalamaları ve yatırım verileri</p>
        <p className="mt-2 text-sm text-dark/60">Son güncelleme: Şubat 2026</p>
      </section>

      <section className="mt-10">
        <h2 className="font-[var(--font-playfair)] text-2xl text-dark">Şehir Bazlı Fiyat Tablosu</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-clay/20 shadow-soft">
          <table className="min-w-full text-sm">
            <thead className="bg-clay text-white">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Şehir</th>
                <th className="px-4 py-3 text-left font-semibold">Ortalama m² Fiyatı</th>
                <th className="px-4 py-3 text-left font-semibold">Min Fiyat</th>
                <th className="px-4 py-3 text-left font-semibold">Max Fiyat</th>
                <th className="px-4 py-3 text-left font-semibold">Yıllık Artış</th>
                <th className="px-4 py-3 text-left font-semibold">Kira Getirisi</th>
              </tr>
            </thead>
            <tbody>
              {cityData.map((item, index) => (
                <tr key={item.city} className={index % 2 === 0 ? "bg-white/70" : "bg-cream/70"}>
                  <td className="px-4 py-3 font-semibold text-dark">{item.city}</td>
                  <td className="px-4 py-3 text-dark">{formatCurrency(item.avgSqm)}</td>
                  <td className="px-4 py-3 text-dark">{formatCurrency(item.min)}</td>
                  <td className="px-4 py-3 text-dark">{formatCurrency(item.max)}</td>
                  <td
                    className={`px-4 py-3 font-semibold ${
                      item.growth === highestGrowth ? "text-clay" : "text-emerald-600"
                    }`}
                  >
                    %{item.growth}
                  </td>
                  <td
                    className={`px-4 py-3 font-semibold ${
                      item.rentalYield === bestYield ? "text-emerald-600" : "text-dark"
                    }`}
                  >
                    %{item.rentalYield}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <article className="glass-card rounded-2xl border border-clay/30 p-5">
          <p className="text-sm font-semibold text-dark/70">🏠 Ortalama Konut Fiyatı</p>
          <p className="mt-2 text-2xl font-bold text-dark">₺7.2M</p>
          <p className="mt-1 text-xs text-dark/60">Türkiye geneli</p>
        </article>
        <article className="glass-card rounded-2xl border border-emerald-300 p-5">
          <p className="text-sm font-semibold text-dark/70">📈 Yıllık Değer Artışı</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">%40</p>
          <p className="mt-1 text-xs text-dark/60">2025-2026</p>
        </article>
        <article className="glass-card rounded-2xl border border-sky-300 p-5">
          <p className="text-sm font-semibold text-dark/70">💰 Ortalama Kira Getirisi</p>
          <p className="mt-2 text-2xl font-bold text-dark">%4.1</p>
        </article>
        <article className="glass-card rounded-2xl border border-amber-300 p-5">
          <p className="text-sm font-semibold text-dark/70">🏦 Güncel Faiz Oranı</p>
          <p className="mt-2 text-2xl font-bold text-dark">%2.89/ay</p>
          <p className="mt-1 text-xs text-dark/60">kamu bankaları</p>
        </article>
      </section>

      <section className="mt-10">
        <h2 className="font-[var(--font-playfair)] text-2xl text-dark">Yıllık Fiyat Trendi (İstanbul)</h2>
        <div className="mt-4 overflow-x-auto rounded-2xl border border-clay/20 shadow-soft">
          <table className="min-w-full text-sm">
            <thead className="bg-clay text-white">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Yıl</th>
                <th className="px-4 py-3 text-left font-semibold">Ortalama m² (TL)</th>
                <th className="px-4 py-3 text-left font-semibold">Yıllık Artış</th>
              </tr>
            </thead>
            <tbody>
              {istanbulTrend.map((item, index) => (
                <tr key={item.year} className={index % 2 === 0 ? "bg-white/70" : "bg-cream/70"}>
                  <td className="px-4 py-3 font-semibold text-dark">{item.year}</td>
                  <td className="px-4 py-3 text-dark">{formatNumber(item.avgSqm)}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-600">%{item.growth}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-[var(--font-playfair)] text-2xl text-dark">Uzman Yorumu</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {insightCards.map((card) => (
            <article key={card.title} className="glass-card rounded-2xl border border-clay/20 p-5">
              <p className="text-sm font-semibold text-clay">{card.icon}</p>
              <h3 className="mt-2 font-semibold text-dark">{card.title}</h3>
              <p className="mt-2 text-sm text-dark/80">{card.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-clay/20 bg-white/70 p-5">
        <h2 className="font-[var(--font-playfair)] text-2xl text-dark">Sonraki Adım</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/" className="rounded-xl bg-clay px-4 py-2 text-sm font-medium text-white transition hover:opacity-90">
            AI ile Kampanya Bul
          </Link>
          <Link
            href="/yatirim"
            className="rounded-xl border border-clay px-4 py-2 text-sm font-medium text-dark transition hover:bg-clay/10"
          >
            Yatırım Analizi Yap
          </Link>
          <Link
            href="/karsilastir"
            className="rounded-xl border border-dark/40 px-4 py-2 text-sm font-medium text-dark transition hover:bg-dark/5"
          >
            Kredi Karşılaştır
          </Link>
        </div>
      </section>

      <p className="mt-8 text-sm text-dark/60">
        Veriler piyasa araştırmalarına dayalı tahmindir. Yatırım kararı için uzman danışmanlığı alınız.
      </p>
    </main>
  );
}
