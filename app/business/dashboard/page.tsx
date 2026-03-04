"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { BusinessProfile, Campaign, CampaignType } from "@/types";
import { formatCurrencyTRY } from "@/lib/campaigns";

type TabKey = "list" | "form";

interface CampaignForm {
  title: string;
  city: string;
  price: number;
  room_type: string;
  campaign_type: CampaignType;
  interest_rate: number;
  max_installment_months: number;
  down_payment_percent: number;
  delivery_date: string;
  area_sqm: number;
  description: string;
  image_url: string;
  is_active: boolean;
}

function getInitialForm(): CampaignForm {
  return {
    title: "",
    city: "İstanbul",
    price: 7000000,
    room_type: "2+1",
    campaign_type: "developer",
    interest_rate: 2.89,
    max_installment_months: 120,
    down_payment_percent: 20,
    delivery_date: "2026",
    area_sqm: 100,
    description: "",
    image_url: "",
    is_active: true
  };
}

function mapCampaignToForm(campaign: Campaign): CampaignForm {
  return {
    title: campaign.title,
    city: campaign.city,
    price: Number(campaign.price),
    room_type: campaign.room_type,
    campaign_type: campaign.campaign_type,
    interest_rate: Number(campaign.interest_rate),
    max_installment_months: campaign.max_installment_months,
    down_payment_percent: Number(campaign.down_payment_percent),
    delivery_date: campaign.delivery_date,
    area_sqm: campaign.area_sqm,
    description: campaign.description ?? "",
    image_url: campaign.image_url ?? "",
    is_active: campaign.is_active
  };
}

export default function BusinessDashboardPage() {
  const router = useRouter();

  const [authLoading, setAuthLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);

  const [tab, setTab] = useState<TabKey>("list");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignLoading, setCampaignLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deleteLoadingId, setDeleteLoadingId] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CampaignForm>(getInitialForm());

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const stats = useMemo(() => {
    const total = campaigns.length;
    const active = campaigns.filter((item) => item.is_active).length;
    const passive = total - active;
    return { total, active, passive };
  }, [campaigns]);

  const loadCampaigns = async (uid: string) => {
    setCampaignLoading(true);
    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(`Kampanyalar yüklenemedi: ${error.message}`);
      setCampaigns([]);
      setCampaignLoading(false);
      return;
    }

    setCampaigns((data ?? []) as Campaign[]);
    setCampaignLoading(false);
  };

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace("/favorites");
        return;
      }

      setUserId(user.id);

      const { data: business, error } = await supabase
        .from("business_profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        setErrorMessage(`Profil kontrolü sırasında hata: ${error.message}`);
        setAuthLoading(false);
        return;
      }

      if (!business) {
        router.replace("/business/register");
        return;
      }

      setProfile(business as BusinessProfile);
      setAuthLoading(false);
      await loadCampaigns(user.id);
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, [router]);

  const clearMessages = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const handleEdit = (campaign: Campaign) => {
    clearMessages();
    setEditingId(campaign.id);
    setForm(mapCampaignToForm(campaign));
    setTab("form");
  };

  const handleDelete = async (campaignId: string) => {
    if (!userId) return;
    const confirmed = window.confirm("Bu kampanyayı silmek istediğinize emin misiniz?");
    if (!confirmed) return;

    clearMessages();
    setDeleteLoadingId(campaignId);

    const { error } = await supabase.from("campaigns").delete().eq("id", campaignId).eq("user_id", userId);

    if (error) {
      setErrorMessage(`Kampanya silinemedi: ${error.message}`);
      setDeleteLoadingId(null);
      return;
    }

    setSuccessMessage("Kampanya başarıyla silindi.");
    setCampaigns((prev) => prev.filter((item) => item.id !== campaignId));
    setDeleteLoadingId(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userId || !profile) return;

    clearMessages();
    setSubmitLoading(true);

    const payload = {
      user_id: userId,
      title: form.title,
      company: profile.company_name,
      city: form.city,
      price: form.price,
      room_type: form.room_type,
      campaign_type: form.campaign_type,
      interest_rate: form.interest_rate,
      max_installment_months: form.max_installment_months,
      down_payment_percent: form.down_payment_percent,
      delivery_date: form.delivery_date,
      area_sqm: form.area_sqm,
      description: form.description || null,
      image_url: form.image_url.trim() === "" ? null : form.image_url.trim(),
      is_active: form.is_active
    };

    if (editingId) {
      const { error } = await supabase.from("campaigns").update(payload).eq("id", editingId).eq("user_id", userId);

      if (error) {
        setErrorMessage(`Kampanya güncellenemedi: ${error.message}`);
        setSubmitLoading(false);
        return;
      }

      setSuccessMessage("Kampanya başarıyla güncellendi.");
    } else {
      const { error } = await supabase.from("campaigns").insert(payload);

      if (error) {
        setErrorMessage(`Kampanya eklenemedi: ${error.message}`);
        setSubmitLoading(false);
        return;
      }

      setSuccessMessage("Kampanya başarıyla eklendi.");
    }

    setSubmitLoading(false);
    setEditingId(null);
    setForm(getInitialForm());
    setTab("list");
    await loadCampaigns(userId);
  };

  if (authLoading) {
    return (
      <main className="mx-auto max-w-7xl px-4 pb-10 pt-16 md:px-6">
        <div className="glass-card rounded-2xl p-6">Yükleniyor...</div>
      </main>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-10 pt-16 md:px-6">
      <section className="mb-6">
        <h1 className="font-[var(--font-playfair)] text-4xl font-semibold text-dark">Hoş geldiniz, {profile.company_name}</h1>
      </section>

      <section className="mb-6 grid gap-4 md:grid-cols-3">
        <article className="glass-card rounded-2xl p-5 shadow-soft">
          <p className="text-sm text-dark/70">Toplam Kampanya</p>
          <p className="mt-2 text-3xl font-semibold text-dark">{stats.total}</p>
        </article>
        <article className="glass-card rounded-2xl p-5 shadow-soft">
          <p className="text-sm text-dark/70">Aktif Kampanya</p>
          <p className="mt-2 text-3xl font-semibold text-green-700">{stats.active}</p>
        </article>
        <article className="glass-card rounded-2xl p-5 shadow-soft">
          <p className="text-sm text-dark/70">Pasif Kampanya</p>
          <p className="mt-2 text-3xl font-semibold text-red-700">{stats.passive}</p>
        </article>
      </section>

      <section className="mb-5 flex flex-wrap gap-2">
        <button
          onClick={() => setTab("list")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === "list" ? "bg-dark text-white" : "border border-dark text-dark"}`}
        >
          Kampanyalarım
        </button>
        <button
          onClick={() => setTab("form")}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === "form" ? "bg-dark text-white" : "border border-dark text-dark"}`}
        >
          Yeni Kampanya Ekle
        </button>
      </section>

      {successMessage ? <p className="mb-4 rounded-lg bg-green-100 px-4 py-3 text-sm text-green-800">{successMessage}</p> : null}
      {errorMessage ? <p className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm text-red-800">{errorMessage}</p> : null}

      {tab === "list" ? (
        <section className="glass-card overflow-hidden rounded-2xl p-4 shadow-soft md:p-5">
          {campaignLoading ? <p>Kampanyalar yükleniyor...</p> : null}

          {!campaignLoading ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-clay/20 bg-sand/30 text-left">
                    <th className="px-3 py-2">Başlık</th>
                    <th className="px-3 py-2">Şehir</th>
                    <th className="px-3 py-2">Fiyat</th>
                    <th className="px-3 py-2">Oda</th>
                    <th className="px-3 py-2">Durum</th>
                    <th className="px-3 py-2">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="border-b border-clay/15">
                      <td className="px-3 py-2 font-medium">{campaign.title}</td>
                      <td className="px-3 py-2">{campaign.city}</td>
                      <td className="px-3 py-2">{formatCurrencyTRY(Number(campaign.price))}</td>
                      <td className="px-3 py-2">{campaign.room_type}</td>
                      <td className="px-3 py-2">
                        {campaign.is_active ? (
                          <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">Aktif</span>
                        ) : (
                          <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-800">Pasif</span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(campaign)}
                            className="rounded-md border border-dark px-3 py-1 text-xs font-medium text-dark"
                          >
                            Düzenle
                          </button>
                          <button
                            onClick={() => handleDelete(campaign.id)}
                            disabled={deleteLoadingId === campaign.id}
                            className="rounded-md border border-red-700 px-3 py-1 text-xs font-medium text-red-700 disabled:opacity-60"
                          >
                            {deleteLoadingId === campaign.id ? "Siliniyor..." : "Sil"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
      ) : null}

      {tab === "form" ? (
        <section className="glass-card rounded-2xl p-5 shadow-soft md:p-6">
          <h2 className="font-[var(--font-playfair)] text-3xl font-semibold text-dark">
            {editingId ? "Kampanya Düzenle" : "Yeni Kampanya Ekle"}
          </h2>

          <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-2 text-sm">
              Başlık
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Şehir
              <select
                required
                value={form.city}
                onChange={(e) => setForm((prev) => ({ ...prev, city: e.target.value }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              >
                <option value="İstanbul">İstanbul</option>
                <option value="Ankara">Ankara</option>
                <option value="İzmir">İzmir</option>
                <option value="Bursa">Bursa</option>
                <option value="Antalya">Antalya</option>
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Fiyat
              <input
                required
                type="number"
                value={form.price}
                onChange={(e) => setForm((prev) => ({ ...prev, price: Number(e.target.value) }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Oda Tipi
              <select
                required
                value={form.room_type}
                onChange={(e) => setForm((prev) => ({ ...prev, room_type: e.target.value }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              >
                <option value="1+1">1+1</option>
                <option value="2+1">2+1</option>
                <option value="3+1">3+1</option>
                <option value="4+1">4+1</option>
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Kampanya Türü
              <select
                required
                value={form.campaign_type}
                onChange={(e) => setForm((prev) => ({ ...prev, campaign_type: e.target.value as CampaignType }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              >
                <option value="developer">developer</option>
                <option value="bank">bank</option>
              </select>
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Faiz Oranı
              <input
                required
                type="number"
                step="0.01"
                value={form.interest_rate}
                onChange={(e) => setForm((prev) => ({ ...prev, interest_rate: Number(e.target.value) }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Maks. Vade
              <input
                required
                type="number"
                value={form.max_installment_months}
                onChange={(e) => setForm((prev) => ({ ...prev, max_installment_months: Number(e.target.value) }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Peşinat %
              <input
                required
                type="number"
                value={form.down_payment_percent}
                onChange={(e) => setForm((prev) => ({ ...prev, down_payment_percent: Number(e.target.value) }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Teslim Tarihi
              <input
                required
                type="text"
                value={form.delivery_date}
                onChange={(e) => setForm((prev) => ({ ...prev, delivery_date: e.target.value }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Alan m²
              <input
                required
                type="number"
                value={form.area_sqm}
                onChange={(e) => setForm((prev) => ({ ...prev, area_sqm: Number(e.target.value) }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
            </label>

            <label className="md:col-span-2 flex flex-col gap-2 text-sm">
              Görsel URL (opsiyonel)
              <input
                type="url"
                placeholder="https://example.com/image.jpg"
                value={form.image_url}
                onChange={(e) => setForm((prev) => ({ ...prev, image_url: e.target.value }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
              {form.image_url.trim() ? (
                <img src={form.image_url} alt="Önizleme" className="mt-2 h-32 w-full rounded-lg object-cover" />
              ) : null}
            </label>

            <label className="md:col-span-2 flex flex-col gap-2 text-sm">
              Açıklama
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                className="rounded-lg border border-clay/25 bg-white px-3 py-2"
              />
            </label>

            <label className="md:col-span-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
              />
              Aktif mi?
            </label>

            <div className="md:col-span-2 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={submitLoading}
                className="rounded-lg bg-clay px-4 py-2 font-medium text-white disabled:opacity-60"
              >
                {submitLoading ? "Kaydediliyor..." : editingId ? "Güncelle" : "Kampanya Ekle"}
              </button>
            </div>
          </form>
        </section>
      ) : null}
    </main>
  );
}
