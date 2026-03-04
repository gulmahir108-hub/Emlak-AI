"use client";

import { useEffect, useMemo, useState } from "react";
import CampaignCard from "@/components/CampaignCard";
import ScenarioCalculator from "@/components/ScenarioCalculator";
import { CampaignWithMatch } from "@/types";

export default function SearchPage() {
  const [results, setResults] = useState<CampaignWithMatch[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<CampaignWithMatch | null>(null);
  const [openModal, setOpenModal] = useState(false);

  const [sortBy, setSortBy] = useState<"match" | "price_asc" | "price_desc" | "area">("match");
  const [filterCity, setFilterCity] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterRoom, setFilterRoom] = useState<string>("all");

  useEffect(() => {
    const raw = localStorage.getItem("emlakai_search_results");
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as CampaignWithMatch[];
      setResults(parsed);
    } catch {
      setResults([]);
    }
  }, []);

  const filteredAndSorted = useMemo(() => {
    let list = [...results];

    if (filterCity !== "all") list = list.filter((c) => c.city === filterCity);
    if (filterType !== "all") list = list.filter((c) => c.campaign_type === filterType);
    if (filterRoom !== "all") list = list.filter((c) => c.room_type === filterRoom);

    if (sortBy === "match") list.sort((a, b) => (b.match_score ?? 0) - (a.match_score ?? 0));
    if (sortBy === "price_asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") list.sort((a, b) => b.price - a.price);
    if (sortBy === "area") list.sort((a, b) => b.area_sqm - a.area_sqm);

    return list;
  }, [results, sortBy, filterCity, filterType, filterRoom]);

  const clearFilters = () => {
    setSortBy("match");
    setFilterCity("all");
    setFilterType("all");
    setFilterRoom("all");
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setSelectedCampaign(null);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
      <div className="mb-7 flex items-center justify-between gap-3">
        <h1 className="font-[var(--font-playfair)] text-4xl font-semibold">AI Eşleşme Sonuçları</h1>
        <p className="text-sm text-dark/70">{filteredAndSorted.length} kampanya bulundu</p>
      </div>

      <section className="glass-card mb-6 rounded-2xl p-4 shadow-soft">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSortBy("match")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${sortBy === "match" ? "bg-clay text-white" : "border border-clay text-clay"}`}
          >
            En Uyumlu
          </button>
          <button
            onClick={() => setSortBy("price_asc")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${sortBy === "price_asc" ? "bg-clay text-white" : "border border-clay text-clay"}`}
          >
            Fiyat ↑
          </button>
          <button
            onClick={() => setSortBy("price_desc")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${sortBy === "price_desc" ? "bg-clay text-white" : "border border-clay text-clay"}`}
          >
            Fiyat ↓
          </button>
          <button
            onClick={() => setSortBy("area")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${sortBy === "area" ? "bg-clay text-white" : "border border-clay text-clay"}`}
          >
            Alan m²
          </button>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-4">
          <label className="flex flex-col gap-2 text-sm">
            Şehir
            <select
              value={filterCity}
              onChange={(e) => setFilterCity(e.target.value)}
              className="rounded-lg border border-clay/20 bg-white px-3 py-2"
            >
              <option value="all">Tümü</option>
              <option value="İstanbul">İstanbul</option>
              <option value="Ankara">Ankara</option>
              <option value="İzmir">İzmir</option>
              <option value="Bursa">Bursa</option>
              <option value="Antalya">Antalya</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Tür
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="rounded-lg border border-clay/20 bg-white px-3 py-2"
            >
              <option value="all">Tümü</option>
              <option value="developer">Müteahhit</option>
              <option value="bank">Banka</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Oda
            <select
              value={filterRoom}
              onChange={(e) => setFilterRoom(e.target.value)}
              className="rounded-lg border border-clay/20 bg-white px-3 py-2"
            >
              <option value="all">Tümü</option>
              <option value="1+1">1+1</option>
              <option value="2+1">2+1</option>
              <option value="3+1">3+1</option>
              <option value="4+1">4+1</option>
            </select>
          </label>

          <div className="flex items-end">
            <button
              onClick={clearFilters}
              className="w-full rounded-lg border border-dark px-4 py-2 text-sm font-medium text-dark transition hover:bg-dark hover:text-white"
            >
              Sonuçları Temizle
            </button>
          </div>
        </div>
      </section>

      <section className="transition-all duration-300">
        {results.length === 0 ? (
          <div className="glass-card rounded-2xl p-6">
            <p>Sonuç bulunamadı. Ana sayfadan yeni arama yapabilirsiniz.</p>
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <div className="glass-card rounded-2xl p-6">
            <p>Seçilen filtrelere uygun kampanya bulunamadı.</p>
            <button
              onClick={clearFilters}
              className="mt-4 rounded-lg bg-clay px-4 py-2 text-sm font-medium text-white"
            >
              Filtreleri Temizle
            </button>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredAndSorted.map((campaign) => (
              <CampaignCard
                key={campaign.id}
                campaign={campaign}
                onCalculate={(value) => {
                  setSelectedCampaign(value);
                  setOpenModal(true);
                }}
              />
            ))}
          </div>
        )}
      </section>

      <ScenarioCalculator campaign={selectedCampaign} isOpen={openModal} onClose={handleCloseModal} />
    </main>
  );
}
