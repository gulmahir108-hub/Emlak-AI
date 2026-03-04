"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import CampaignCard from "@/components/CampaignCard";
import { Campaign } from "@/types";
import { supabase } from "@/lib/supabase";

interface FavoriteRow {
  campaign: Campaign;
}

function FavoritesContent() {
  const searchParams = useSearchParams();
  const initialMessage = useMemo(() => searchParams.get("message"), [searchParams]);

  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(initialMessage);
  const [favorites, setFavorites] = useState<Campaign[]>([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [sendingLink, setSendingLink] = useState(false);

  // IMPORTANT: In Supabase Dashboard > Authentication > URL Configuration
  // Set Site URL to: http://localhost:3000
  // Add to Redirect URLs: http://localhost:3000/auth/callback

  useEffect(() => {
    setStatusMessage(initialMessage);
  }, [initialMessage]);

  useEffect(() => {
    let active = true;

    const initAuth = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!active) return;
      setUserId(user?.id ?? null);
      setAuthLoading(false);
    };

    initAuth();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUserId(session?.user?.id ?? null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadFavorites = async () => {
      if (!userId) {
        setFavorites([]);
        return;
      }

      setFavoritesLoading(true);

      const { data, error } = await supabase
        .from("favorites")
        .select("campaign:campaign_id(*)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (error) {
        setStatusMessage("Favoriler yüklenirken bir hata oluştu.");
        setFavorites([]);
        setFavoritesLoading(false);
        return;
      }

      const rows = (data ?? []) as unknown as FavoriteRow[];
      setFavorites(rows.map((row) => row.campaign).filter(Boolean));
      setFavoritesLoading(false);
    };

    loadFavorites();

    return () => {
      active = false;
    };
  }, [userId]);

  const sendMagicLink = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setSendingLink(true);
    setStatusMessage(null);

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    });

    if (error) {
      setStatusMessage(`Bağlantı gönderilemedi: ${error.message}`);
      setSendingLink(false);
      return;
    }

    setStatusMessage("Giriş bağlantısı e-posta adresinize başarıyla gönderildi. Lütfen e-postanızı kontrol edin.");
    setSendingLink(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setFavorites([]);
    setStatusMessage("Çıkış yapıldı.");
  };

  const handleFavoriteChange = (campaignId: string, isFavorite: boolean) => {
    if (!isFavorite) {
      setFavorites((prev) => prev.filter((campaign) => campaign.id !== campaignId));
    }
  };

  return (
    <>
      <div className="mb-7 flex items-center justify-between">
        <h1 className="font-[var(--font-playfair)] text-4xl font-semibold">Favorilerim</h1>
      </div>

      {authLoading ? <p>Oturum kontrol ediliyor...</p> : null}

      {!authLoading && !userId ? (
        <section className="glass-card rounded-2xl p-6">
          <h2 className="text-2xl font-semibold">Favorilerim sayfasına hoş geldiniz.</h2>
          <p className="mt-2 text-dark/80">
            Favorilerinizi görmek ve kaydetmek için e-posta adresinizle giriş yapın.
          </p>

          <form onSubmit={sendMagicLink} className="mt-5 flex flex-col gap-3 md:flex-row">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-posta adresiniz"
              className="flex-1 rounded-lg border border-clay/25 px-4 py-3"
            />
            <button
              type="submit"
              disabled={sendingLink}
              className="rounded-lg bg-clay px-5 py-3 font-medium text-white transition hover:bg-clay/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {sendingLink ? "Gönderiliyor..." : "Giriş Bağlantısı Gönder"}
            </button>
          </form>
        </section>
      ) : null}

      {statusMessage ? <p className="mt-4 text-sm text-dark/80">{statusMessage}</p> : null}

      {!authLoading && userId ? (
        <section>
          <button
            onClick={signOut}
            className="mb-4 rounded-lg border border-clay px-4 py-2 text-sm text-clay hover:bg-clay hover:text-white"
          >
            Çıkış Yap
          </button>

          {favoritesLoading ? <p>Favoriler yükleniyor...</p> : null}

          {!favoritesLoading && favorites.length === 0 ? (
            <div className="glass-card rounded-2xl p-6">Henüz favori kampanyanız yok.</div>
          ) : null}

          {!favoritesLoading && favorites.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {favorites.map((campaign) => (
                <CampaignCard key={campaign.id} campaign={campaign} onFavoriteChange={handleFavoriteChange} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </>
  );
}

export default function FavoritesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
      <React.Suspense fallback={<p>Sayfa yükleniyor...</p>}>
        <FavoritesContent />
      </React.Suspense>
    </main>
  );
}
