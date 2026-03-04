"use client";

import { useState } from "react";
import { Campaign, CalculateResponsePayload } from "@/types";
import { formatCurrencyTRY } from "@/lib/campaigns";
import InvestmentScore from "./InvestmentScore";

interface CreditSimulatorProps {
  campaign: Campaign;
}

export default function CreditSimulator({ campaign }: CreditSimulatorProps) {
  const [downPaymentPercent, setDownPaymentPercent] = useState(campaign.down_payment_percent);
  const [interestRate, setInterestRate] = useState(campaign.interest_rate);
  const [months, setMonths] = useState(campaign.max_installment_months);
  const [result, setResult] = useState<CalculateResponsePayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runSimulation = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: campaign.price,
          downPaymentPercent,
          interestRate,
          months
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "Simülasyon yapılamadı.");
      }

      setResult(await res.json());
    } catch (e) {
      const message = e instanceof Error ? e.message : "Beklenmeyen hata oluştu.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5 shadow-soft">
      <h3 className="font-[var(--font-playfair)] text-2xl font-semibold">Kredi Simülatörü</h3>
      <form onSubmit={runSimulation} className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          Peşinat (%)
          <input
            type="number"
            min={0}
            max={100}
            step={1}
            value={downPaymentPercent}
            onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
            className="rounded-lg border border-clay/25 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Faiz Oranı (%)
          <input
            type="number"
            min={0}
            max={10}
            step={0.01}
            value={interestRate}
            onChange={(e) => setInterestRate(Number(e.target.value))}
            className="rounded-lg border border-clay/25 px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Vade (Ay)
          <input
            type="number"
            min={1}
            max={360}
            step={1}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="rounded-lg border border-clay/25 px-3 py-2"
          />
        </label>

        <button
          type="submit"
          disabled={loading}
          className="md:col-span-3 rounded-lg bg-clay px-4 py-3 font-medium text-white transition hover:bg-clay/90 disabled:opacity-60"
        >
          {loading ? "Hesaplanıyor..." : "Simülasyonu Çalıştır"}
        </button>
      </form>

      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}

      {result ? (
        <div className="mt-6 flex flex-col gap-6">
          <div className="grid gap-2 text-sm bg-clay/5 p-4 rounded-xl border border-clay/10">
            <h4 className="font-semibold text-clay mb-2 uppercase tracking-wide text-xs">Temel Excel Tablosu</h4>
            <div className="flex justify-between border-b border-dark/5 pb-1"><span className="text-dark/70">Aylık Ödeme:</span> <strong className="text-dark">{formatCurrencyTRY(result.monthlyPayment)}</strong></div>
            <div className="flex justify-between border-b border-dark/5 pb-1"><span className="text-dark/70">Kullanılan Kredi:</span> <strong className="text-dark">{formatCurrencyTRY(result.loanAmount)}</strong></div>
            <div className="flex justify-between border-b border-dark/5 pb-1"><span className="text-dark/70">Toplam Ödeme:</span> <strong className="text-dark">{formatCurrencyTRY(result.totalPayment)}</strong></div>
            <div className="flex justify-between border-b border-dark/5 pb-1"><span className="text-dark/70">Toplam Banka Faizi:</span> <strong className="text-dark">{formatCurrencyTRY(result.totalInterest)}</strong></div>
            <div className="mt-2 text-xs text-dark/50 italic text-right">*Bu hesaplama tahmini piyasa koşullarını yansıtır.</div>
          </div>

          {(result.roiMonths && result.aiRecommendation && result.investmentScore !== undefined) ? (
            <InvestmentScore
              score={result.investmentScore}
              roiMonths={result.roiMonths}
              aiRecommendation={result.aiRecommendation}
            />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
