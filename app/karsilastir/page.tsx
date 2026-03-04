"use client";

import { useMemo, useState } from "react";

const banks = [
  { name: "Ziraat Bankası", logo: "🏦", rate: 2.89, maxMonths: 120, minDownPayment: 20 },
  { name: "Halkbank", logo: "🏦", rate: 2.89, maxMonths: 120, minDownPayment: 20 },
  { name: "Vakıfbank", logo: "🏦", rate: 2.89, maxMonths: 120, minDownPayment: 20 },
  { name: "Garanti BBVA", logo: "🏦", rate: 2.99, maxMonths: 120, minDownPayment: 20 },
  { name: "İş Bankası", logo: "🏦", rate: 2.99, maxMonths: 120, minDownPayment: 20 },
  { name: "Yapı Kredi", logo: "🏦", rate: 3.05, maxMonths: 120, minDownPayment: 20 },
  { name: "Akbank", logo: "🏦", rate: 2.99, maxMonths: 120, minDownPayment: 20 },
  { name: "Denizbank", logo: "🏦", rate: 3.09, maxMonths: 120, minDownPayment: 20 }
];

const monthOptions = [60, 84, 120, 180, 240];

interface ComparisonRow {
  name: string;
  logo: string;
  rate: number;
  maxMonths: number;
  minDownPayment: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value);
}

export default function KarsilastirPage() {
  const [price, setPrice] = useState(3000000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [months, setMonths] = useState(120);

  const [criteria, setCriteria] = useState({
    price: 3000000,
    downPaymentPercent: 20,
    months: 120
  });

  const results = useMemo(() => {
    const loanAmount = criteria.price - (criteria.price * criteria.downPaymentPercent) / 100;

    const calculated = banks.map((bank) => {
      const monthlyRate = bank.rate / 100;
      const monthlyPayment =
        (loanAmount * (monthlyRate * (1 + monthlyRate) ** criteria.months)) /
        ((1 + monthlyRate) ** criteria.months - 1);
      const totalPayment = monthlyPayment * criteria.months;
      const totalInterest = totalPayment - loanAmount;

      return {
        name: bank.name,
        logo: bank.logo,
        rate: bank.rate,
        maxMonths: bank.maxMonths,
        minDownPayment: bank.minDownPayment,
        monthlyPayment,
        totalPayment,
        totalInterest
      } as ComparisonRow;
    });

    return calculated.sort((a, b) => a.monthlyPayment - b.monthlyPayment);
  }, [criteria]);

  const bestBankName = results[0]?.name ?? "";

  const onCompare = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCriteria({
      price,
      downPaymentPercent,
      months
    });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
      <section>
        <h1 className="font-[var(--font-playfair)] text-4xl font-semibold text-dark md:text-5xl">
          Banka Kredi Karşılaştırma
        </h1>
        <p className="mt-2 text-dark/80">Farklı bankaların kredi tekliflerini yan yana karşılaştırın</p>
      </section>

      <section className="glass-card mt-6 rounded-2xl p-5 shadow-soft md:p-6">
        <form onSubmit={onCompare} className="grid gap-4 md:grid-cols-4">
          <label className="flex flex-col gap-2 text-sm">
            Ev Fiyatı
            <input
              type="number"
              min={500000}
              step={50000}
              value={price}
              onChange={(e) => setPrice(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Peşinat (%)
            <input
              type="number"
              min={0}
              max={100}
              step={1}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Vade
            <select
              value={months}
              onChange={(e) => setMonths(Number(e.target.value))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            >
              {monthOptions.map((month) => (
                <option key={month} value={month}>
                  {month} ay
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-lg bg-clay px-4 py-2.5 font-medium text-white transition hover:bg-clay/90"
            >
              Karşılaştır
            </button>
          </div>
        </form>
      </section>

      <section className="mt-7 hidden md:block">
        <div className="overflow-hidden rounded-2xl border border-clay/20">
          <table className="w-full border-collapse bg-white/70 text-sm">
            <thead>
              <tr className="bg-sand/35 text-left text-dark">
                <th className="px-4 py-3">Banka</th>
                <th className="px-4 py-3">Aylık Ödeme</th>
                <th className="px-4 py-3">Toplam Ödeme</th>
                <th className="px-4 py-3">Toplam Faiz</th>
                <th className="px-4 py-3">Faiz Oranı (%)</th>
                <th className="px-4 py-3">Maks. Vade</th>
              </tr>
            </thead>
            <tbody>
              {results.map((bank) => {
                const best = bank.name === bestBankName;
                return (
                  <tr
                    key={bank.name}
                    className={`border-t border-clay/15 ${best ? "bg-green-50 ring-1 ring-green-300" : ""}`}
                  >
                    <td className="px-4 py-3 font-medium text-dark">
                      <div className="flex items-center gap-2">
                        <span>{bank.logo}</span>
                        <span>{bank.name}</span>
                        {best ? (
                          <span className="rounded-full bg-green-600 px-2 py-0.5 text-xs font-semibold text-white">
                            En Uygun 🏆
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className={`px-4 py-3 font-semibold ${best ? "text-clay" : "text-dark"}`}>
                      {formatCurrency(bank.monthlyPayment)}
                    </td>
                    <td className="px-4 py-3">{formatCurrency(bank.totalPayment)}</td>
                    <td className="px-4 py-3">{formatCurrency(bank.totalInterest)}</td>
                    <td className="px-4 py-3">%{bank.rate.toFixed(2)}</td>
                    <td className="px-4 py-3">{bank.maxMonths} ay</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:hidden">
        {results.map((bank) => {
          const best = bank.name === bestBankName;
          return (
            <article
              key={bank.name}
              className={`glass-card rounded-2xl p-4 ${best ? "border border-green-400 bg-green-50/70" : ""}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-[var(--font-playfair)] text-xl font-semibold text-dark">
                  <span>{bank.logo}</span>
                  <span>{bank.name}</span>
                </h3>
                {best ? (
                  <span className="rounded-full bg-green-600 px-2 py-0.5 text-xs font-semibold text-white">
                    En Uygun 🏆
                  </span>
                ) : null}
              </div>

              <div className="grid gap-1 text-sm text-dark/90">
                <p className={best ? "font-semibold text-clay" : ""}>
                  <strong>Aylık Ödeme:</strong> {formatCurrency(bank.monthlyPayment)}
                </p>
                <p>
                  <strong>Toplam Ödeme:</strong> {formatCurrency(bank.totalPayment)}
                </p>
                <p>
                  <strong>Toplam Faiz:</strong> {formatCurrency(bank.totalInterest)}
                </p>
                <p>
                  <strong>Faiz Oranı:</strong> %{bank.rate.toFixed(2)}
                </p>
                <p>
                  <strong>Maks. Vade:</strong> {bank.maxMonths} ay
                </p>
              </div>
            </article>
          );
        })}
      </section>

      <p className="mt-6 text-sm text-dark/70">
        * Faiz oranları ve piyasa verileri 2026 yılı Türkiye koşullarına göre tahmini olarak hazırlanmıştır. Güncel
        oranlar için bankanızla iletişime geçiniz.
      </p>
    </main>
  );
}
