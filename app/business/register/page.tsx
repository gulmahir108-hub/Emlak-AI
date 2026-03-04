"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function BusinessRegisterPage() {
  const router = useRouter();

  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [form, setForm] = useState({
    company_name: "",
    email: "",
    company_type: "developer",
    phone: "",
    city: "İstanbul"
  });

  useEffect(() => {
    let active = true;

    const checkUser = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace("/favorites");
        return;
      }

      setUserId(user.id);
      setForm((prev) => ({ ...prev, email: user.email ?? "" }));

      const { data: existing } = await supabase
        .from("business_profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (existing) {
        router.replace("/business/dashboard");
        return;
      }

      setLoading(false);
    };

    checkUser();

    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!userId) return;

    setErrorMessage(null);
    setSubmitting(true);

    const { error } = await supabase.from("business_profiles").insert({
      user_id: userId,
      company_name: form.company_name,
      company_type: form.company_type,
      phone: form.phone || null,
      city: form.city || null
    });

    if (error) {
      setErrorMessage(`Kayıt işlemi başarısız: ${error.message}`);
      setSubmitting(false);
      return;
    }

    router.push("/business/dashboard");
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-4xl px-4 pb-10 pt-16 md:px-6">
        <div className="glass-card rounded-2xl p-6">Yükleniyor...</div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-4 pb-10 pt-16 md:px-6">
      <section className="glass-card rounded-2xl p-6 shadow-soft">
        <h1 className="font-[var(--font-playfair)] text-4xl font-semibold text-dark">İşletme Kaydı</h1>
        <p className="mt-2 text-dark/75">İşletme hesabınızı oluşturarak kampanyalarınızı yönetmeye başlayın.</p>

        <form onSubmit={handleSubmit} className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="flex flex-col gap-2 text-sm">
            Şirket Adı
            <input
              required
              type="text"
              value={form.company_name}
              onChange={(e) => setForm((prev) => ({ ...prev, company_name: e.target.value }))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            E-posta
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Şirket Türü
            <select
              required
              value={form.company_type}
              onChange={(e) => setForm((prev) => ({ ...prev, company_type: e.target.value }))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            >
              <option value="developer">Müteahhit</option>
              <option value="bank">Banka</option>
              <option value="agency">Emlak Ofisi</option>
            </select>
          </label>

          <label className="flex flex-col gap-2 text-sm">
            Telefon
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              className="rounded-lg border border-clay/25 bg-white px-3 py-2"
            />
          </label>

          <label className="flex flex-col gap-2 text-sm md:col-span-2">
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

          {errorMessage ? <p className="md:col-span-2 text-sm text-red-700">{errorMessage}</p> : null}

          <button
            type="submit"
            disabled={submitting}
            className="md:col-span-2 rounded-lg bg-clay px-4 py-3 font-medium text-white disabled:opacity-60"
          >
            {submitting ? "Kaydediliyor..." : "Kayıt Ol"}
          </button>
        </form>
      </section>
    </main>
  );
}
