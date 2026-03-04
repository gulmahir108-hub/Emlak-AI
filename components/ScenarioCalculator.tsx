"use client";

import { useEffect, useState } from "react";
import { Campaign, CalculateResponsePayload } from "@/types";
import { formatCurrencyTRY } from "@/lib/campaigns";

interface ScenarioCalculatorProps {
  campaign: Campaign | null;
  isOpen: boolean;
  onClose: () => void;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(value);
}

export default function ScenarioCalculator({ campaign, isOpen, onClose }: ScenarioCalculatorProps) {
  const [data, setData] = useState<CalculateResponsePayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!isOpen || !campaign) return;
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            price: campaign.price,
            downPaymentPercent: campaign.down_payment_percent,
            interestRate: campaign.interest_rate,
            months: campaign.max_installment_months
          })
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error ?? "Hesaplama yapılamadı.");
        }

        const payload = await res.json();
        setData(payload);
      } catch (e) {
        const message = e instanceof Error ? e.message : "Beklenmeyen hata oluştu.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [campaign, isOpen]);

  if (!isOpen || !campaign) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <div className="glass-card max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-[var(--font-playfair)] text-2xl font-semibold">{campaign.title} - Senaryo</h3>
          <button onClick={onClose} className="rounded-md border border-dark px-3 py-1 text-sm">
            Kapat
          </button>
        </div>

        {loading ? <p>Hesaplanıyor...</p> : null}
        {error ? <p className="text-red-700">{error}</p> : null}

        {data ? (
          <>
            <div className="overflow-hidden rounded-xl border border-clay/20">
              <table className="w-full border-collapse">
                <tbody>
                  <tr className="border-b border-clay/15">
                    <td className="bg-sand/30 px-4 py-3 font-medium">Peşinat</td>
                    <td className="px-4 py-3">{formatCurrencyTRY(data.downPayment)}</td>
                  </tr>
                  <tr className="border-b border-clay/15">
                    <td className="bg-sand/30 px-4 py-3 font-medium">Kredi Tutarı</td>
                    <td className="px-4 py-3">{formatCurrencyTRY(data.loanAmount)}</td>
                  </tr>
                  <tr className="border-b border-clay/15">
                    <td className="bg-sand/30 px-4 py-3 font-medium">Aylık Oran</td>
                    <td className="px-4 py-3">%{formatNumber(data.monthlyRate * 100)}</td>
                  </tr>
                  <tr className="border-b border-clay/15">
                    <td className="bg-sand/30 px-4 py-3 font-medium">Aylık Ödeme</td>
                    <td className="px-4 py-3">{formatCurrencyTRY(data.monthlyPayment)}</td>
                  </tr>
                  <tr className="border-b border-clay/15">
                    <td className="bg-sand/30 px-4 py-3 font-medium">Toplam Ödeme</td>
                    <td className="px-4 py-3">{formatCurrencyTRY(data.totalPayment)}</td>
                  </tr>
                  <tr className="border-b border-clay/15">
                    <td className="bg-sand/30 px-4 py-3 font-medium">Toplam Faiz</td>
                    <td className="px-4 py-3">{formatCurrencyTRY(data.totalInterest)}</td>
                  </tr>
                  <tr className="border-b border-clay/15">
                    <td className="bg-sand/30 px-4 py-3 font-medium">Tahmini Kira</td>
                    <td className="px-4 py-3">{formatCurrencyTRY(data.estimatedRent)}</td>
                  </tr>
                  <tr>
                    <td className="bg-sand/30 px-4 py-3 font-medium">5 Yıl Sonra Değer</td>
                    <td className="px-4 py-3">{formatCurrencyTRY(data.fiveYearValue)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-dark/70">Bu hesaplama tahminidir.</p>
          </>
        ) : null}
      </div>
    </div>
  );
}
