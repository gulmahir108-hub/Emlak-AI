"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type CityName = "İstanbul" | "Ankara" | "İzmir" | "Bursa" | "Antalya";

interface NeighborhoodMetrics {
  transport: number;
  schools: number;
  shopping: number;
  parks: number;
  safety: number;
  avgPrice: number;
  avgRent: number;
  summary: string;
}

type NeighborhoodData = Record<CityName, Record<string, NeighborhoodMetrics>>;

const neighborhoodData: NeighborhoodData = {
  İstanbul: {
    Kadıköy: {
      transport: 95,
      schools: 88,
      shopping: 92,
      parks: 75,
      safety: 82,
      avgPrice: 15000000,
      avgRent: 45000,
      summary: "İstanbul'un en gözde yaşam alanı. Metro, vapur, çarşı."
    },
    Beşiktaş: {
      transport: 93,
      schools: 85,
      shopping: 90,
      parks: 70,
      safety: 85,
      avgPrice: 18000000,
      avgRent: 55000,
      summary: "Boğaz manzarası, canlı sosyal hayat, iş merkezlerine yakınlık."
    },
    Ümraniye: {
      transport: 78,
      schools: 75,
      shopping: 82,
      parks: 65,
      safety: 78,
      avgPrice: 7500000,
      avgRent: 25000,
      summary: "Gelişen iş merkezi, uygun fiyat, E-5 bağlantısı."
    },
    Başakşehir: {
      transport: 72,
      schools: 80,
      shopping: 78,
      parks: 85,
      safety: 88,
      avgPrice: 8500000,
      avgRent: 28000,
      summary: "Yeni gelişim bölgesi, geniş yeşil alanlar, aile dostu."
    },
    Esenyurt: {
      transport: 70,
      schools: 68,
      shopping: 75,
      parks: 60,
      safety: 70,
      avgPrice: 4500000,
      avgRent: 18000,
      summary: "Uygun fiyatlı konut, yoğun nüfus, gelişmekte olan altyapı."
    },
    Sarıyer: {
      transport: 65,
      schools: 82,
      shopping: 70,
      parks: 90,
      safety: 90,
      avgPrice: 22000000,
      avgRent: 65000,
      summary: "Boğaz kıyısı lüks yaşam, doğa, prestij."
    }
  },
  Ankara: {
    Çankaya: {
      transport: 88,
      schools: 90,
      shopping: 88,
      parks: 78,
      safety: 88,
      avgPrice: 9500000,
      avgRent: 32000,
      summary: "Ankara'nın kalbi, hükümet merkezi, prestijli yaşam."
    },
    Keçiören: {
      transport: 82,
      schools: 78,
      shopping: 80,
      parks: 72,
      safety: 80,
      avgPrice: 4500000,
      avgRent: 16000,
      summary: "Uygun fiyatlı, köklü mahalleler, metro bağlantısı."
    },
    Etimesgut: {
      transport: 75,
      schools: 75,
      shopping: 72,
      parks: 80,
      safety: 82,
      avgPrice: 5500000,
      avgRent: 18000,
      summary: "Yeni gelişim, geniş caddeler, uygun fiyat."
    },
    Yenimahalle: {
      transport: 80,
      schools: 76,
      shopping: 78,
      parks: 68,
      safety: 79,
      avgPrice: 6000000,
      avgRent: 20000,
      summary: "Sanayi ve ticaret merkezi, ulaşım kolaylığı."
    }
  },
  İzmir: {
    Karşıyaka: {
      transport: 88,
      schools: 85,
      shopping: 87,
      parks: 80,
      safety: 86,
      avgPrice: 7500000,
      avgRent: 28000,
      summary: "İzmir'in en sevilen yakası, deniz, çarşı, huzur."
    },
    Bornova: {
      transport: 85,
      schools: 88,
      shopping: 82,
      parks: 75,
      safety: 84,
      avgPrice: 6000000,
      avgRent: 22000,
      summary: "Üniversite şehri, genç nüfus, metro."
    },
    Alsancak: {
      transport: 90,
      schools: 80,
      shopping: 92,
      parks: 65,
      safety: 82,
      avgPrice: 12000000,
      avgRent: 42000,
      summary: "Şehir merkezi, gece hayatı, deniz manzarası."
    },
    Çiğli: {
      transport: 72,
      schools: 70,
      shopping: 68,
      parks: 70,
      safety: 75,
      avgPrice: 4500000,
      avgRent: 16000,
      summary: "Sanayi yakını, uygun fiyat, gelişen bölge."
    }
  },
  Bursa: {
    Nilüfer: {
      transport: 80,
      schools: 85,
      shopping: 82,
      parks: 88,
      safety: 88,
      avgPrice: 5500000,
      avgRent: 20000,
      summary: "Bursa'nın en modern ilçesi, yeşil, sakin, aile dostu."
    },
    Osmangazi: {
      transport: 85,
      schools: 80,
      shopping: 85,
      parks: 72,
      safety: 82,
      avgPrice: 4800000,
      avgRent: 17000,
      summary: "Tarihi merkez, çarşı, iş hayatı."
    }
  },
  Antalya: {
    Muratpaşa: {
      transport: 85,
      schools: 80,
      shopping: 88,
      parks: 78,
      safety: 82,
      avgPrice: 8500000,
      avgRent: 30000,
      summary: "Antalya merkezi, turizm, alışveriş, sahil."
    },
    Kepez: {
      transport: 75,
      schools: 72,
      shopping: 75,
      parks: 68,
      safety: 76,
      avgPrice: 4500000,
      avgRent: 16000,
      summary: "Uygun fiyatlı, gelişen altyapı, şehir bağlantısı."
    },
    Konyaaltı: {
      transport: 78,
      schools: 78,
      shopping: 80,
      parks: 90,
      safety: 85,
      avgPrice: 11000000,
      avgRent: 38000,
      summary: "Sahil yaşamı, yabancı yatırımcı ilgisi, prestij."
    }
  }
};

const cityOptions = Object.keys(neighborhoodData) as CityName[];

function currency(value: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value);
}

function gradeFromScore(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 85) return "A";
  if (score >= 78) return "B+";
  if (score >= 70) return "B";
  return "C";
}

function scoreColor(score: number): string {
  if (score >= 85) return "text-emerald-600";
  if (score >= 70) return "text-amber-500";
  return "text-orange-500";
}

export default function MahalleAnaliziPage() {
  const [selectedCity, setSelectedCity] = useState<CityName>("İstanbul");
  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    Object.keys(neighborhoodData["İstanbul"])[0]
  );
  const [activeCity, setActiveCity] = useState<CityName | null>(null);
  const [activeDistrict, setActiveDistrict] = useState<string | null>(null);
  const [animateBars, setAnimateBars] = useState(false);

  const districtOptions = useMemo(
    () => Object.keys(neighborhoodData[selectedCity]),
    [selectedCity]
  );

  useEffect(() => {
    setSelectedDistrict(districtOptions[0]);
  }, [districtOptions]);

  const activeMetrics =
    activeCity && activeDistrict ? neighborhoodData[activeCity][activeDistrict] : null;

  const overallScore = activeMetrics
    ? Math.round(
        (activeMetrics.transport +
          activeMetrics.schools +
          activeMetrics.shopping +
          activeMetrics.parks +
          activeMetrics.safety) /
          5
      )
    : 0;

  const grade = gradeFromScore(overallScore);

  const scoreItems = activeMetrics
    ? [
        { key: "transport", label: "🚇 Ulaşım", value: activeMetrics.transport },
        { key: "schools", label: "🏫 Eğitim", value: activeMetrics.schools },
        { key: "shopping", label: "🛍️ Alışveriş", value: activeMetrics.shopping },
        { key: "parks", label: "🌳 Yeşil Alan", value: activeMetrics.parks },
        { key: "safety", label: "🔒 Güvenlik", value: activeMetrics.safety }
      ]
    : [];

  const handleAnalyze = () => {
    setActiveCity(selectedCity);
    setActiveDistrict(selectedDistrict);
    setAnimateBars(false);
    window.setTimeout(() => setAnimateBars(true), 60);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-12 pt-16 md:px-6">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">
          ✦ Mahalle Analizi
        </p>
        <h1 className="mt-3 font-[var(--font-playfair)] text-4xl text-dark md:text-5xl">
          Mahallenizi Keşfedin
        </h1>
        <p className="mt-3 max-w-3xl text-dark/80">
          Okul, ulaşım, market ve yaşam kalitesi skorları
        </p>
      </section>

      <section className="glass-card mt-8 rounded-2xl border border-clay/20 p-5">
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <label className="flex flex-col gap-2 text-sm font-medium text-dark">
            Şehir
            <select
              value={selectedCity}
              onChange={(event) => setSelectedCity(event.target.value as CityName)}
              className="rounded-xl border border-clay/30 bg-white/90 px-3 py-2 text-dark outline-none focus:ring-2 focus:ring-clay/40"
            >
              {cityOptions.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm font-medium text-dark">
            İlçe
            <select
              value={selectedDistrict}
              onChange={(event) => setSelectedDistrict(event.target.value)}
              className="rounded-xl border border-clay/30 bg-white/90 px-3 py-2 text-dark outline-none focus:ring-2 focus:ring-clay/40"
            >
              {districtOptions.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleAnalyze}
            className="rounded-xl bg-clay px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Analiz Et
          </button>
        </div>
      </section>

      {activeMetrics ? (
        <section className="mt-8 space-y-5">
          <article className="glass-card rounded-2xl border border-clay/20 p-6">
            <p className="text-sm text-dark/70">Genel Skor</p>
            <div className="mt-2 flex items-end gap-3">
              <p className={`text-6xl font-bold ${scoreColor(overallScore)}`}>{overallScore}</p>
              <p className="mb-2 text-xl font-semibold text-dark/70">/100</p>
              <span className={`mb-2 rounded-full px-3 py-1 text-sm font-semibold ${scoreColor(overallScore)}`}>
                {grade}
              </span>
            </div>
            <p className="mt-2 text-sm text-dark/70">
              {activeDistrict}, {activeCity}
            </p>
          </article>

          <article className="glass-card rounded-2xl border border-clay/20 p-6">
            <h2 className="font-[var(--font-playfair)] text-2xl text-dark">Kategori Skorları</h2>
            <div className="mt-4 space-y-4">
              {scoreItems.map((item) => (
                <div key={item.key}>
                  <div className="mb-1 flex items-center justify-between text-sm font-medium text-dark">
                    <span>{item.label}</span>
                    <span>{item.value}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-clay/20">
                    <div
                      className="h-2.5 rounded-full bg-clay transition-all duration-1000 ease-in-out"
                      style={{ width: `${animateBars ? item.value : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div className="grid gap-4 sm:grid-cols-2">
            <article className="glass-card rounded-2xl border border-clay/20 p-5">
              <p className="text-sm font-medium text-dark/70">Ortalama Satış Fiyatı</p>
              <p className="mt-2 text-3xl font-bold text-dark">{currency(activeMetrics.avgPrice)}</p>
            </article>
            <article className="glass-card rounded-2xl border border-clay/20 p-5">
              <p className="text-sm font-medium text-dark/70">Ortalama Kira</p>
              <p className="mt-2 text-3xl font-bold text-dark">{currency(activeMetrics.avgRent)}</p>
            </article>
          </div>

          <article className="glass-card rounded-2xl border border-clay/20 p-5">
            <h3 className="font-semibold text-dark">Bölge Özeti</h3>
            <p className="mt-2 text-dark/80">{activeMetrics.summary}</p>
            <Link
              href={`/?city=${encodeURIComponent(activeCity ?? selectedCity)}` as any}
              className="mt-4 inline-flex rounded-xl bg-clay px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Bu bölgede kampanya ara
            </Link>
          </article>
        </section>
      ) : null}
    </main>
  );
}
