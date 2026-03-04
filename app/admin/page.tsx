"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { BusinessProfile, Campaign, CampaignType, PriceAlert } from "@/types";
import { formatCurrencyTRY } from "@/lib/campaigns";

type TabKey = "campaigns" | "form" | "businesses" | "alerts";

interface CampaignForm {
  title: string;
  company: string;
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

const cityOptions = ["İstanbul", "Ankara", "İzmir", "Bursa", "Antalya"];
const roomOptions = ["1+1", "2+1", "3+1", "4+1"];

function getInitialForm(): CampaignForm {
  return {
    title: "",
    company: "",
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
    company: campaign.company,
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

function alertCampaignTypeLabel(type: string): string {
  if (type === "developer") return "Müteahhit";
  if (type === "bank") return "Banka";
  return "Tümü";
}

export default function AdminPage() {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("campaigns");

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "";

  const [authLoading, setAuthLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignLoading, setCampaignLoading] = useState(false);

  const [businessProfiles, setBusinessProfiles] = useState<BusinessProfile[]>([]);
  const [businessLoading, setBusinessLoading] = useState(false);
  const [businessActionId, setBusinessActionId] = useState<string | null>(null);

  const [alerts, setAlerts] = useState<PriceAlert[]>([]);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alertDeleteId, setAlertDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState<CampaignForm>(getInitialForm());
  const [editingId, setEditingId] = useState<string | null>(null);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [deleteLoadingId, setDeleteLoadingId] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const isAdmin = useMemo(() => {
    if (!userEmail || !adminEmail) return false;
    return userEmail.toLowerCase() === adminEmail.toLowerCase();
  }, [adminEmail, userEmail]);

  const resetMessages = () => {
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  const loadCampaigns = async () => {
    setCampaignLoading(true);
    const { data, error } = await supabase
      .from("campaigns")
      .select("*")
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

  const loadBusinessProfiles = async () => {
    setBusinessLoading(true);
    const { data, error } = await supabase
      .from("business_profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(`İşletmeler yüklenemedi: ${error.message}`);
      setBusinessProfiles([]);
      setBusinessLoading(false);
      return;
    }

    setBusinessProfiles((data ?? []) as BusinessProfile[]);
    setBusinessLoading(false);
  };

  const loadAlerts = async () => {
    setAlertsLoading(true);
    const { data, error } = await supabase
      .from("price_alerts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(`Alarmlar yüklenemedi: ${error.message}`);
      setAlerts([]);
      setAlertsLoading(false);
      return;
    }

    setAlerts((data ?? []) as PriceAlert[]);
    setAlertsLoading(false);
  };

  useEffect(() => {
    let active = true;

    const bootstrapAuth = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (!active) return;

      const email = user?.email ?? null;
      setUserEmail(email);
      setAuthLoading(false);

      if (!email) {
        router.replace("/favorites");
      }
    };

    void bootstrapAuth();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      const email = session?.user?.email ?? null;
      setUserEmail(email);
      setAuthLoading(false);

      if (!email) {
        router.replace("/favorites");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      void loadCampaigns();
      void loadBusinessProfiles();
      void loadAlerts();
    }
  }, [authLoading, isAdmin]);

  const handleEdit = (campaign: Campaign) => {
    resetMessages();
    setEditingId(campaign.id);
    setForm(mapCampaignToForm(campaign));
    setTab("form");
  };

  const handleDelete = async (campaignId: string) => {
    const confirmed = window.confirm("Bu kampanyayı silmek istediğinize emin misiniz?");
    if (!confirmed) return;

    resetMessages();
    setDeleteLoadingId(campaignId);

    const { error } = await supabase.from("campaigns").delete().eq("id", campaignId);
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
    resetMessages();
    setSubmitLoading(true);

    const payload = {
      title: form.title,
      company: form.company,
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
      const { error } = await supabase.from("campaigns").update(payload).eq("id", editingId);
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
    setTab("campaigns");
    await loadCampaigns();
  };

  const approveBusiness = async (businessId: string) => {
    resetMessages();
    setBusinessActionId(businessId);

    const { error } = await supabase.from("business_profiles").update({ is_approved: true }).eq("id", businessId);
    if (error) {
      setErrorMessage(`İşletme onaylanamadı: ${error.message}`);
      setBusinessActionId(null);
      return;
    }

    setSuccessMessage("İşletme başarıyla onaylandı.");
    setBusinessProfiles((prev) => prev.map((item) => (item.id === businessId ? { ...item, is_approved: true } : item)));
    setBusinessActionId(null);
  };

  const rejectBusiness = async (businessId: string) => {
    const confirmed = window.confirm("Bu işletme kaydını silmek istediğinize emin misiniz?");
    if (!confirmed) return;

    resetMessages();
    setBusinessActionId(businessId);

    const { error } = await supabase.from("business_profiles").delete().eq("id", businessId);
    if (error) {
      setErrorMessage(`İşletme reddedilemedi: ${error.message}`);
      setBusinessActionId(null);
      return;
    }

    setSuccessMessage("İşletme kaydı silindi.");
    setBusinessProfiles((prev) => prev.filter((item) => item.id !== businessId));
    setBusinessActionId(null);
  };

  const handleDeleteAlert = async (alertId: string) => {
    const confirmed = window.confirm("Bu alarmı silmek istediğinize emin misiniz?");
    if (!confirmed) return;

    resetMessages();
    setAlertDeleteId(alertId);

    const { error } = await supabase.from("price_alerts").delete().eq("id", alertId);
    if (error) {
      setErrorMessage(`Alarm silinemedi: ${error.message}`);
      setAlertDeleteId(null);
      return;
    }

    setSuccessMessage("Alarm başarıyla silindi.");
    setAlerts((prev) => prev.filter((item) => item.id !== alertId));
    setAlertDeleteId(null);
  };

  if (authLoading) {
    return (
      <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
        <div className="glass-card rounded-2xl p-6">Oturum kontrol ediliyor...</div>
      </main>
    );
  }

  if (!userEmail) return null;

  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
        <section className="glass-card rounded-2xl p-6">
          <h1 className="font-[var(--font-playfair)] text-3xl font-semibold text-dark">Erişim reddedildi</h1>
          <p className="mt-2 text-dark/80">Bu sayfayı görüntülemek için admin yetkisine sahip olmalısınız.</p>
          <Link href="/" className="mt-5 inline-block rounded-lg bg-clay px-4 py-2 font-medium text-white">
            Ana Sayfaya Dön
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-10 pt-16 md:px-6">
      <section className="mb-6">
        <h1 className="font-[var(--font-playfair)] text-4xl font-semibold text-dark">Admin Paneli</h1>
        <p className="mt-1 text-dark/75">Kampanya, işletme ve alarm yönetimi</p>
      </section>

      <section className="mb-5 flex flex-wrap gap-2">
        <button
          onClick={() => {
            resetMessages();
            setTab("campaigns");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === "campaigns" ? "bg-dark text-white" : "border border-dark text-dark"}`}
        >
          Kampanyalar
        </button>
        <button
          onClick={() => {
            resetMessages();
            setTab("form");
            if (!editingId) setForm(getInitialForm());
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === "form" ? "bg-dark text-white" : "border border-dark text-dark"}`}
        >
          Yeni Ekle
        </button>
        <button
          onClick={() => {
            resetMessages();
            setTab("businesses");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === "businesses" ? "bg-dark text-white" : "border border-dark text-dark"}`}
        >
          İşletmeler
        </button>
        <button
          onClick={() => {
            resetMessages();
            setTab("alerts");
          }}
          className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === "alerts" ? "bg-dark text-white" : "border border-dark text-dark"}`}
        >
          Alarmlar
        </button>
      </section>

      {successMessage ? (
        <p className="mb-4 rounded-lg bg-green-100 px-4 py-3 text-sm text-green-800">{successMessage}</p>
      ) : null}
      {errorMessage ? <p className="mb-4 rounded-lg bg-red-100 px-4 py-3 text-sm text-red-800">{errorMessage}</p> : null}

      {tab === "campaigns" ? (
        <section className="glass-card overflow-hidden rounded-2xl p-4 shadow-soft md:p-5">
          {campaignLoading ? <p>Kampanyalar yükleniyor...</p> : null}

          {!campaignLoading ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[920px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-clay/20 bg-sand/30 text-left text-dark">
                    <th className="px-3 py-2">Başlık</th>
                    <th className="px-3 py-2">Şehir</th>
                    <th className="px-3 py-2">Fiyat</th>
                    <th className="px-3 py-2">Oda</th>
                    <th className="px-3 py-2">Tür</th>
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
                      <td className="px-3 py-2">{campaign.campaign_type}</td>
                      <td className="px-3 py-2">
                        {campaign.is_active ? (
                          <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
                            Aktif
                          </span>
                        ) : (
                          <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-800">
                            Pasif
                          </span>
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
                            onClick={() => void handleDelete(campaign.id)}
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
            {editingId ? "Kampanya Düzenle" : "Yeni Kampanya"}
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
              Şirket
              <input
                required
                type="text"
                value={form.company}
                onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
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
                {cityOptions.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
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
                {roomOptions.map((room) => (
                  <option key={room} value={room}>
                    {room}
                  </option>
                ))}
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

              {editingId ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(getInitialForm());
                    setTab("campaigns");
                  }}
                  className="rounded-lg border border-dark px-4 py-2 font-medium text-dark"
                >
                  İptal
                </button>
              ) : null}
            </div>
          </form>
        </section>
      ) : null}

      {tab === "businesses" ? (
        <section className="glass-card overflow-hidden rounded-2xl p-4 shadow-soft md:p-5">
          {businessLoading ? <p>İşletmeler yükleniyor...</p> : null}

          {!businessLoading ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-clay/20 bg-sand/30 text-left text-dark">
                    <th className="px-3 py-2">Şirket Adı</th>
                    <th className="px-3 py-2">Tür</th>
                    <th className="px-3 py-2">Şehir</th>
                    <th className="px-3 py-2">Telefon</th>
                    <th className="px-3 py-2">Durum</th>
                    <th className="px-3 py-2">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {businessProfiles.map((business) => (
                    <tr key={business.id} className="border-b border-clay/15">
                      <td className="px-3 py-2 font-medium">{business.company_name}</td>
                      <td className="px-3 py-2">{business.company_type}</td>
                      <td className="px-3 py-2">{business.city ?? "-"}</td>
                      <td className="px-3 py-2">{business.phone ?? "-"}</td>
                      <td className="px-3 py-2">
                        {business.is_approved ? (
                          <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-800">
                            Onaylı
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-800">
                            Beklemede
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => void approveBusiness(business.id)}
                            disabled={businessActionId === business.id || business.is_approved}
                            className="rounded-md border border-green-700 px-3 py-1 text-xs font-medium text-green-700 disabled:opacity-60"
                          >
                            {businessActionId === business.id ? "İşleniyor..." : "Onayla"}
                          </button>
                          <button
                            onClick={() => void rejectBusiness(business.id)}
                            disabled={businessActionId === business.id}
                            className="rounded-md border border-red-700 px-3 py-1 text-xs font-medium text-red-700 disabled:opacity-60"
                          >
                            Reddet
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

      {tab === "alerts" ? (
        <section className="glass-card overflow-hidden rounded-2xl p-4 shadow-soft md:p-5">
          {alertsLoading ? <p>Alarmlar yükleniyor...</p> : null}

          {!alertsLoading ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-clay/20 bg-sand/30 text-left text-dark">
                    <th className="px-3 py-2">Ad</th>
                    <th className="px-3 py-2">Email</th>
                    <th className="px-3 py-2">Şehir</th>
                    <th className="px-3 py-2">Bütçe</th>
                    <th className="px-3 py-2">Oda</th>
                    <th className="px-3 py-2">Tarih</th>
                    <th className="px-3 py-2">İşlemler</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((alert) => (
                    <tr key={alert.id} className="border-b border-clay/15">
                      <td className="px-3 py-2 font-medium">{alert.full_name}</td>
                      <td className="px-3 py-2">{alert.email}</td>
                      <td className="px-3 py-2">{alert.city === "all" ? "Tümü" : alert.city}</td>
                      <td className="px-3 py-2">{formatCurrencyTRY(Number(alert.max_budget))}</td>
                      <td className="px-3 py-2">
                        {alert.room_type === "all" ? "Farketmez" : `${alert.room_type} / ${alertCampaignTypeLabel(alert.campaign_type)}`}
                      </td>
                      <td className="px-3 py-2">
                        {new Date(alert.created_at).toLocaleDateString("tr-TR")}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          onClick={() => void handleDeleteAlert(alert.id)}
                          disabled={alertDeleteId === alert.id}
                          className="rounded-md border border-red-700 px-3 py-1 text-xs font-medium text-red-700 disabled:opacity-60"
                        >
                          {alertDeleteId === alert.id ? "Siliniyor..." : "Sil"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </section>
      ) : null}
    </main>
  );
}
