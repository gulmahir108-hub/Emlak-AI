"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MatchRequestPayload } from "@/types";
import { formatCurrencyTRY } from "@/lib/campaigns";

const cities = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya"];
const roomTypes = ["1+1", "2+1", "3+1", "4+1"];

export default function SearchForm() {
  const router = useRouter();
  const [form, setForm] = useState<MatchRequestPayload>({
    city: "İstanbul",
    purpose: "Oturum",
    roomType: "2+1",
    campaignType: "all",
    budget: 7000000
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error ?? "AI eşleştirme sırasında hata oluştu.");
      }

      const data = await res.json();
      localStorage.setItem("emlakai_search_results", JSON.stringify(data.results ?? []));
      localStorage.setItem("emlakai_search_filters", JSON.stringify(form));
      router.push("/search");
    } catch (e) {
      const message = e instanceof Error ? e.message : "Beklenmeyen hata oluştu.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="glass-card rounded-2xl p-6 shadow-soft">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Şehir</span>
          <select
            className="rounded-lg border border-clay/20 bg-white px-3 py-2"
            value={form.city}
            onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
          >
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Amaç</span>
          <select
            className="rounded-lg border border-clay/20 bg-white px-3 py-2"
            value={form.purpose}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, purpose: e.target.value as "Oturum" | "Yatırım" }))
            }
          >
            <option value="Oturum">Oturum</option>
            <option value="Yatırım">Yatırım</option>
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Oda Tipi</span>
          <select
            className="rounded-lg border border-clay/20 bg-white px-3 py-2"
            value={form.roomType}
            onChange={(e) => setForm((prev) => ({ ...prev, roomType: e.target.value }))}
          >
            {roomTypes.map((room) => (
              <option key={room} value={room}>
                {room}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Kampanya Türü</span>
          <select
            className="rounded-lg border border-clay/20 bg-white px-3 py-2"
            value={form.campaignType}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                campaignType: e.target.value as MatchRequestPayload["campaignType"]
              }))
            }
          >
            <option value="all">Tümü</option>
            <option value="developer">Müteahhit</option>
            <option value="bank">Banka</option>
          </select>
        </label>

        <label className="md:col-span-2 flex flex-col gap-2">
          <span className="text-sm font-medium">Bütçe: {formatCurrencyTRY(form.budget)}</span>
          <input
            type="range"
            min={2000000}
            max={35000000}
            step={500000}
            value={form.budget}
            onChange={(e) => setForm((prev) => ({ ...prev, budget: Number(e.target.value) }))}
            className="h-2 cursor-pointer appearance-none rounded-lg bg-sand"
          />
        </label>
      </div>

      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 w-full rounded-lg bg-clay px-4 py-3 font-medium text-white transition hover:bg-clay/90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Eşleştiriliyor..." : "AI ile Kampanya Bul"}
      </button>
    </form>
  );
}
