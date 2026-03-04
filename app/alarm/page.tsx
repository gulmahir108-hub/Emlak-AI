"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";

type AlertCity = "all" | "İstanbul" | "Ankara" | "İzmir" | "Bursa" | "Antalya";
type AlertRoom = "all" | "1+1" | "2+1" | "3+1" | "4+1";
type AlertCampaignType = "all" | "developer" | "bank";

interface PriceAlertRow {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  city: AlertCity;
  max_budget: number;
  room_type: AlertRoom;
  campaign_type: AlertCampaignType;
  is_active: boolean;
  created_at: string;
}

interface AlertFormState {
  fullName: string;
  email: string;
  city: AlertCity;
  maxBudget: number;
  roomType: AlertRoom;
  campaignType: AlertCampaignType;
}

const initialForm: AlertFormState = {
  fullName: "",
  email: "",
  city: "all",
  maxBudget: 7000000,
  roomType: "all",
  campaignType: "all"
};

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0
  }).format(value);
}

function cityLabel(value: AlertCity): string {
  return value === "all" ? "Tümü" : value;
}

function roomLabel(value: AlertRoom): string {
  return value === "all" ? "Farketmez" : value;
}

function campaignTypeLabel(value: AlertCampaignType): string {
  if (value === "developer") return "Müteahhit";
  if (value === "bank") return "Banka";
  return "Tümü";
}

export default function AlarmPage() {
  const [form, setForm] = useState<AlertFormState>(initialForm);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [userId, setUserId] = useState<string | null>(null);
  const [alertsLoading, setAlertsLoading] = useState(false);
  const [alerts, setAlerts] = useState<PriceAlertRow[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const isLoggedIn = useMemo(() => Boolean(userId), [userId]);

  const loadMyAlerts = async (currentUserId: string) => {
    setAlertsLoading(true);
    const { data, error } = await supabase
      .from("price_alerts")
      .select("*")
      .eq("user_id", currentUserId)
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(`Alarmlar yüklenemedi: ${error.message}`);
      setAlerts([]);
      setAlertsLoading(false);
      return;
    }

    setAlerts((data ?? []) as PriceAlertRow[]);
    setAlertsLoading(false);
  };

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();
      if (!active) return;

      const currentUserId = user?.id ?? null;
      const email = user?.email ?? "";
      setUserId(currentUserId);
      if (email) setForm((prev) => ({ ...prev, email }));

      if (currentUserId) {
        await loadMyAlerts(currentUserId);
      }
    };

    void bootstrap();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      const currentUserId = session?.user?.id ?? null;
      const email = session?.user?.email ?? "";
      setUserId(currentUserId);
      if (email) setForm((prev) => ({ ...prev, email }));

      if (currentUserId) {
        await loadMyAlerts(currentUserId);
      } else {
        setAlerts([]);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSuccessMessage(null);
    setErrorMessage(null);
    setSubmitLoading(true);

    const payload = {
      user_id: userId,
      full_name: form.fullName.trim(),
      email: form.email.trim(),
      city: form.city,
      max_budget: Number(form.maxBudget),
      room_type: form.roomType,
      campaign_type: form.campaignType,
      is_active: true
    };

    const { error } = await supabase.from("price_alerts").insert(payload);
    if (error) {
      setErrorMessage(`Alarm kurulamadı: ${error.message}`);
      setSubmitLoading(false);
      return;
    }

    setSuccessMessage(
      `✅ Alarmınız kuruldu! Uygun kampanya çıkınca ${payload.email} adresine bildirim göndereceğiz.`
    );
    setSubmitLoading(false);
    setForm((prev) => ({ ...initialForm, email: prev.email, fullName: prev.fullName }));

    if (userId) {
      await loadMyAlerts(userId);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Bu alarmı silmek istediğinize emin misiniz?");
    if (!confirmed) return;

    setDeleteId(id);
    setErrorMessage(null);

    const { error } = await supabase.from("price_alerts").delete().eq("id", id);
    if (error) {
      setErrorMessage(`Alarm silinemedi: ${error.message}`);
      setDeleteId(null);
      return;
    }

    setAlerts((prev) => prev.filter((item) => item.id !== id));
    setDeleteId(null);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 pb-12 pt-16 md:px-6">
      <section>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">✦ Fiyat Alarmı</p>
        <h1 className="mt-3 font-[var(--font-playfair)] text-4xl text-dark md:text-5xl">
          Hayalindeki Eve Alarm Kur
        </h1>
        <p className="mt-3 max-w-3xl text-dark/80">
          Bütçene uygun kampanya çıkınca seni haberdar edelim
        </p>
      </section>

      <section className="glass-card mt-8 rounded-2xl border border-clay/20 p-5 md:p-6">
        <h2 className="font-[var(--font-playfair)] text-2xl text-dark">Yeni Alarm</h2>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm text-dark">
            Ad Soyad
            <input
              required
              type="text"
              value={form.fullName}
              onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
              className="rounded-xl border border-clay/30 bg-white/90 px-3 py-2 outline-none focus:ring-2 focus:ring-clay/40"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-dark">
            E-posta
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              className="rounded-xl border border-clay/30 bg-white/90 px-3 py-2 outline-none focus:ring-2 focus:ring-clay/40"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-dark">
            Şehir
            <select
              value={form.city}
              onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value as AlertCity }))}
              className="rounded-xl border border-clay/30 bg-white/90 px-3 py-2 outline-none focus:ring-2 focus:ring-clay/40"
            >
              <option value="all">Tümü</option>
              <option value="İstanbul">İstanbul</option>
              <option value="Ankara">Ankara</option>
              <option value="İzmir">İzmir</option>
              <option value="Bursa">Bursa</option>
              <option value="Antalya">Antalya</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-dark">
            Maksimum Bütçe
            <input
              required
              type="number"
              value={form.maxBudget}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, maxBudget: Number(event.target.value) || 0 }))
              }
              className="rounded-xl border border-clay/30 bg-white/90 px-3 py-2 outline-none focus:ring-2 focus:ring-clay/40"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm text-dark">
            Oda Tipi
            <select
              value={form.roomType}
              onChange={(event) => setForm((prev) => ({ ...prev, roomType: event.target.value as AlertRoom }))}
              className="rounded-xl border border-clay/30 bg-white/90 px-3 py-2 outline-none focus:ring-2 focus:ring-clay/40"
            >
              <option value="all">Farketmez</option>
              <option value="1+1">1+1</option>
              <option value="2+1">2+1</option>
              <option value="3+1">3+1</option>
              <option value="4+1">4+1</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm text-dark">
            Kampanya Türü
            <select
              value={form.campaignType}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, campaignType: event.target.value as AlertCampaignType }))
              }
              className="rounded-xl border border-clay/30 bg-white/90 px-3 py-2 outline-none focus:ring-2 focus:ring-clay/40"
            >
              <option value="all">Tümü</option>
              <option value="developer">Müteahhit</option>
              <option value="bank">Banka</option>
            </select>
          </label>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitLoading}
              className="rounded-xl bg-clay px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {submitLoading ? "Kuruluyor..." : "Alarm Kur"}
            </button>
          </div>
        </form>
      </section>

      {successMessage ? (
        <section className="glass-card mt-4 rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 text-emerald-800">
          {successMessage}
        </section>
      ) : null}

      {errorMessage ? (
        <section className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">
          {errorMessage}
        </section>
      ) : null}

      <section className="mt-10">
        <h2 className="font-[var(--font-playfair)] text-2xl text-dark">Alarmlarım</h2>

        {!isLoggedIn ? (
          <p className="mt-3 text-sm text-dark/70">
            Alarmlarınızı görmek için giriş yapın. Giriş yapmadan da alarm kurabilirsiniz.
          </p>
        ) : null}

        {isLoggedIn && alertsLoading ? <p className="mt-3 text-dark/70">Alarmlar yükleniyor...</p> : null}

        {isLoggedIn && !alertsLoading && alerts.length === 0 ? (
          <p className="mt-3 text-dark/70">Henüz kayıtlı alarmınız yok.</p>
        ) : null}

        {isLoggedIn && alerts.length > 0 ? (
          <div className="mt-4 grid gap-3">
            {alerts.map((alert) => (
              <article key={alert.id} className="glass-card rounded-2xl border border-clay/20 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm text-dark/70">Şehir</p>
                    <p className="font-semibold text-dark">{cityLabel(alert.city)}</p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Aktif
                  </span>
                </div>

                <div className="mt-3 grid gap-3 text-sm text-dark md:grid-cols-3">
                  <div>
                    <p className="text-dark/60">Bütçe</p>
                    <p className="font-medium">{formatCurrency(Number(alert.max_budget))}</p>
                  </div>
                  <div>
                    <p className="text-dark/60">Oda Tipi</p>
                    <p className="font-medium">{roomLabel(alert.room_type)}</p>
                  </div>
                  <div>
                    <p className="text-dark/60">Kampanya Türü</p>
                    <p className="font-medium">{campaignTypeLabel(alert.campaign_type)}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => void handleDelete(alert.id)}
                  disabled={deleteId === alert.id}
                  className="mt-4 rounded-lg border border-red-600 px-4 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-60"
                >
                  {deleteId === alert.id ? "Siliniyor..." : "Alarmı Sil"}
                </button>
              </article>
            ))}
          </div>
        ) : null}
      </section>
    </main>
  );
}
