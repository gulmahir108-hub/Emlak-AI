"use client";

import { useMemo, useState } from "react";

interface YearlyRow {
  year: number;
  propertyValueAtYear: number;
  totalRentCollected: number;
  totalReturn: number;
  roi: number;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("tr-TR", {
    maximumFractionDigits: 2
  }).format(value);
}

export default function YatirimPage() {
  const [priceInput, setPriceInput] = useState(7000000);
  const [downPaymentInput, setDownPaymentInput] = useState(20);
  const [monthlyRentInput, setMonthlyRentInput] = useState(30000);
  const [annualAppreciationInput, setAnnualAppreciationInput] = useState(40);
  const [annualExpenseInput, setAnnualExpenseInput] = useState(24000);
  const [analysisPeriodInput, setAnalysisPeriodInput] = useState(10);

  const [params, setParams] = useState({
    price: 7000000,
    downPaymentPercent: 20,
    monthlyRent: 30000,
    annualAppreciation: 40,
    annualExpense: 24000,
    analysisPeriod: 10
  });

  const result = useMemo(() => {
    const downPayment = (params.price * params.downPaymentPercent) / 100;
    const loanAmount = params.price - downPayment;
    const annualRent = params.monthlyRent * 12;
    const netAnnualRent = annualRent - params.annualExpense;
    const grossRentalYield = (annualRent / params.price) * 100;
    const netRentalYield = (netAnnualRent / params.price) * 100;

    const rows: YearlyRow[] = [];

    for (let year = 1; year <= params.analysisPeriod; year += 1) {
      const propertyValueAtYear = params.price * (1 + params.annualAppreciation / 100) ** year;
      const totalRentCollected = netAnnualRent * year;
      const totalReturn = propertyValueAtYear - params.price + totalRentCollected;
      const roi = downPayment === 0 ? 0 : (totalReturn / downPayment) * 100;

      rows.push({
        year,
        propertyValueAtYear,
        totalRentCollected,
        totalReturn,
        roi
      });
    }

    const finalYear = rows[rows.length - 1];
    const paybackYears = netAnnualRent <= 0 ? Infinity : downPayment / netAnnualRent;

    return {
      downPayment,
      loanAmount,
      annualRent,
      netAnnualRent,
      grossRentalYield,
      netRentalYield,
      rows,
      finalYear,
      paybackYears
    };
  }, [params]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setParams({
      price: priceInput,
      downPaymentPercent: downPaymentInput,
      monthlyRent: monthlyRentInput,
      annualAppreciation: annualAppreciationInput,
      annualExpense: annualExpenseInput,
      analysisPeriod: analysisPeriodInput
    });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">✦ Yatırım Analizi</p>
        <h1 className="mt-3 font-[var(--font-playfair)] text-5xl font-semibold leading-tight text-dark md:text-6xl">
          Gayrimenkulün Sana Ne Kazandırır?
        </h1>
        <p className="mt-3 text-dark/80">Almayı düşündüğün evin yatırım getirisini hesapla</p>
      </section>

      <section className="glass-card mt-7 rounded-2xl p-5 shadow-soft md:p-6">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-2 text-sm">
            Ev Fiyatı (TL)
            <input
              type="number"
              min={100000}
              value={priceInput}
              onChange={(e) => setPriceInput(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Peşinat (%)
            <input
              type="number"
              min={0}
              max={100}
              value={downPaymentInput}
              onChange={(e) => setDownPaymentInput(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Aylık Kira Geliri (TL)
            <input
              type="number"
              min={0}
              value={monthlyRentInput}
              onChange={(e) => setMonthlyRentInput(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Yıllık Değer Artışı (%)
            <input
              type="number"
              min={0}
              max={100}
              value={annualAppreciationInput}
              onChange={(e) => setAnnualAppreciationInput(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Yıllık Gider (aidat, vergi vs.) (TL)
            <input
              type="number"
              min={0}
              value={annualExpenseInput}
              onChange={(e) => setAnnualExpenseInput(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Analiz Süresi
            <select
              value={analysisPeriodInput}
              onChange={(e) => setAnalysisPeriodInput(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            >
              <option value={5}>5 yıl</option>
              <option value={10}>10 yıl</option>
              <option value={15}>15 yıl</option>
              <option value={20}>20 yıl</option>
            </select>
          </label>

          <div className="lg:col-span-3">
            <button
              type="submit"
              className="w-full rounded-lg bg-clay px-4 py-3 font-medium text-white transition hover:bg-clay/90"
            >
              Analizi Hesapla
            </button>
          </div>
        </form>
      </section>

      <section className="mt-7 grid gap-4 md:grid-cols-2">
        <article className="glass-card rounded-2xl border border-clay/30 p-5 shadow-soft">
          <p className="text-sm text-dark/70">Brüt Kira Getirisi</p>
          <p className="mt-2 text-3xl font-semibold text-clay">%{formatNumber(result.grossRentalYield)}</p>
        </article>
        <article className="glass-card rounded-2xl border border-clay/30 p-5 shadow-soft">
          <p className="text-sm text-dark/70">Net Kira Getirisi</p>
          <p className="mt-2 text-3xl font-semibold text-dark">%{formatNumber(result.netRentalYield)}</p>
        </article>
        <article className="glass-card rounded-2xl border border-clay/30 p-5 shadow-soft">
          <p className="text-sm text-dark/70">Tahmini {params.analysisPeriod} Yıl Sonu Değeri</p>
          <p className="mt-2 text-3xl font-semibold text-dark">{formatCurrency(result.finalYear?.propertyValueAtYear ?? 0)}</p>
        </article>
        <article className="glass-card rounded-2xl border border-clay/30 p-5 shadow-soft">
          <p className="text-sm text-dark/70">Toplam Yatırım Getirisi (ROI)</p>
          <p className={`mt-2 text-3xl font-semibold ${(result.finalYear?.roi ?? 0) >= 0 ? "text-green-700" : "text-red-700"}`}>
            %{formatNumber(result.finalYear?.roi ?? 0)}
          </p>
        </article>
      </section>

      <section className="mt-7 overflow-hidden rounded-2xl border border-clay/20">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="bg-clay text-left text-white">
                <th className="px-4 py-3">Yıl</th>
                <th className="px-4 py-3">Mülk Değeri</th>
                <th className="px-4 py-3">Kira Geliri (Kümülatif)</th>
                <th className="px-4 py-3">Toplam Getiri</th>
                <th className="px-4 py-3">ROI (%)</th>
              </tr>
            </thead>
            <tbody>
              {result.rows.map((row, index) => (
                <tr key={row.year} className={index % 2 === 0 ? "bg-white/70" : "bg-sand/25"}>
                  <td className="px-4 py-3 font-medium text-dark">{row.year}</td>
                  <td className="px-4 py-3">{formatCurrency(row.propertyValueAtYear)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.totalRentCollected)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.totalReturn)}</td>
                  <td className={`px-4 py-3 font-semibold ${row.roi >= 0 ? "text-green-700" : "text-red-700"}`}>
                    %{formatNumber(row.roi)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-7 grid gap-4 md:grid-cols-3">
        <article className="glass-card rounded-2xl p-5 shadow-soft">
          <p className="text-xl">💰</p>
          <p className="mt-2 text-sm text-dark/70">Aylık Net Kira</p>
          <p className="mt-1 text-xl font-semibold text-dark">{formatCurrency(result.netAnnualRent / 12)}</p>
        </article>

        <article className="glass-card rounded-2xl p-5 shadow-soft">
          <p className="text-xl">📈</p>
          <p className="mt-2 text-sm text-dark/70">{params.analysisPeriod} Yılda Değer Artışı</p>
          <p className="mt-1 text-xl font-semibold text-dark">
            {formatCurrency((result.finalYear?.propertyValueAtYear ?? params.price) - params.price)}
          </p>
        </article>

        <article className="glass-card rounded-2xl p-5 shadow-soft">
          <p className="text-xl">🎯</p>
          <p className="mt-2 text-sm text-dark/70">Peşinat Geri Dönüş Süresi</p>
          <p className="mt-1 text-xl font-semibold text-dark">
            {Number.isFinite(result.paybackYears) ? `${formatNumber(result.paybackYears)} yıl` : "Hesaplanamaz"}
          </p>
        </article>
      </section>

      <p className="mt-6 text-sm text-dark/70">
        * Faiz oranları ve piyasa verileri 2026 yılı Türkiye koşullarına göre tahmini olarak hazırlanmıştır. Güncel
        oranlar için bankanızla iletişime geçiniz.
      </p>
      <p className="mt-2 text-sm text-dark/70">
        Bu hesaplamalar tahmini nitelikte olup gerçek piyasa koşullarından farklılık gösterebilir.
      </p>
    </main>
  );
}
