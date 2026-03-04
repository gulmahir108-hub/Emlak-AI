"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CampaignWithMatch } from "@/types";
import { formatCurrencyTRY } from "@/lib/campaigns";
import { supabase } from "@/lib/supabase";
import CampaignImage from "@/components/CampaignImage";

interface CampaignCardProps {
  campaign: CampaignWithMatch;
  onCalculate?: (campaign: CampaignWithMatch) => void;
  onFavoriteChange?: (campaignId: string, isFavorite: boolean) => void;
}

function getMatchBadgeClass(score: number): string {
  if (score >= 80) return "bg-green-600 text-white";
  if (score >= 60) return "bg-amber-500 text-white";
  return "bg-gray-500 text-white";
}

export default function CampaignCard({ campaign, onCalculate, onFavoriteChange }: CampaignCardProps) {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;

    const syncFavoriteState = async (uid: string | null) => {
      if (!active) return;
      setUserId(uid);

      if (!uid) {
        setIsFavorite(false);
        setChecking(false);
        return;
      }

      setChecking(true);
      const { data: fav } = await supabase
        .from("favorites")
        .select("id")
        .eq("user_id", uid)
        .eq("campaign_id", campaign.id)
        .maybeSingle();

      if (!active) return;
      setIsFavorite(Boolean(fav));
      setChecking(false);
    };

    const bootstrap = async () => {
      const {
        data: { user }
      } = await supabase.auth.getUser();
      await syncFavoriteState(user?.id ?? null);
    };

    bootstrap();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      await syncFavoriteState(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [campaign.id]);

  const toggleFavorite = async () => {
    if (!userId) {
      router.push("/favorites?message=Favorilere%20eklemek%20icin%20once%20giris%20yapin.");
      return;
    }

    setBusy(true);

    try {
      if (isFavorite) {
        const { error } = await supabase
          .from("favorites")
          .delete()
          .eq("user_id", userId)
          .eq("campaign_id", campaign.id);

        if (error) throw error;

        setIsFavorite(false);
        onFavoriteChange?.(campaign.id, false);
      } else {
        const { error } = await supabase.from("favorites").insert({
          user_id: userId,
          campaign_id: campaign.id
        });

        if (error) throw error;

        setIsFavorite(true);
        onFavoriteChange?.(campaign.id, true);
      }
    } catch {
      alert("Favori işlemi sırasında bir hata oluştu.");
    } finally {
      setBusy(false);
    }
  };

  const score = campaign.match_score ?? 0;

  return (
    <article className="glass-card overflow-hidden rounded-2xl shadow-soft">
      <CampaignImage
        imageUrl={campaign.image_url}
        city={campaign.city}
        title={campaign.title}
        className="h-48 w-full rounded-t-2xl"
      />

      <div className="rounded-b-2xl p-5">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h3 className="font-[var(--font-playfair)] text-2xl font-semibold text-dark">{campaign.title}</h3>
            <p className="text-sm text-dark/70">{campaign.company}</p>
          </div>
          {typeof campaign.match_score === "number" ? (
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${getMatchBadgeClass(score)}`}>
              Uyum: {campaign.match_score}
            </span>
          ) : null}
        </div>

        <div className="grid gap-2 text-sm text-dark/90">
          <p>
            <strong>Şehir:</strong> {campaign.city}
          </p>
          <p>
            <strong>Fiyat:</strong> {formatCurrencyTRY(campaign.price)}
          </p>
          <p>
            <strong>Oda:</strong> {campaign.room_type}
          </p>
          <p>
            <strong>Alan:</strong> {campaign.area_sqm} m²
          </p>
          <p>
            <strong>Teslim:</strong> {campaign.delivery_date}
          </p>
        </div>

        {campaign.match_reason ? <p className="mt-3 text-sm italic text-dark/80">{campaign.match_reason}</p> : null}

        <div className="mt-5 grid gap-2 md:grid-cols-3">
          <button
            onClick={toggleFavorite}
            disabled={busy || checking}
            className="rounded-lg border border-clay px-3 py-2 text-sm font-medium text-clay transition hover:bg-clay hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {checking ? "Kontrol ediliyor..." : isFavorite ? "Favoriden Çıkar" : "Favorile"}
          </button>

          <button
            onClick={() => onCalculate?.(campaign)}
            className="rounded-lg bg-dark px-3 py-2 text-sm font-medium text-white transition hover:bg-dark/90"
          >
            Hesapla
          </button>

          <Link
            href={`/campaign/${campaign.id}`}
            className="rounded-lg border border-dark px-3 py-2 text-center text-sm font-medium text-dark transition hover:bg-dark hover:text-white"
          >
            Detay
          </Link>
        </div>
      </div>
    </article>
  );
}
