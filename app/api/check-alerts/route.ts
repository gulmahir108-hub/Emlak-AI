import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

interface PriceAlert {
  id: string;
  email: string;
  city: string;
  max_budget: number;
  room_type: string;
  campaign_type: string;
}

interface CampaignRow {
  id: string;
  title: string;
  city: string;
  price: number;
}

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.SCRAPE_SECRET;
  if (!secret) return false;

  const headerSecret =
    request.headers.get("x-scrape-secret") ??
    request.headers.get("scrape-secret") ??
    "";
  const authHeader = request.headers.get("authorization") ?? "";
  const bearerSecret = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : "";

  return headerSecret === secret || bearerSecret === secret;
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY."
    );
  }

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function getCampaignLinkBase(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

function buildEmailHtml(campaigns: CampaignRow[]): string {
  const list = campaigns
    .map((campaign) => {
      const formatted = new Intl.NumberFormat("tr-TR", {
        style: "currency",
        currency: "TRY",
        maximumFractionDigits: 0
      }).format(Number(campaign.price));

      return `<li style="margin-bottom:10px;">
        <strong>${campaign.title}</strong><br/>
        ${campaign.city} - ${formatted}<br/>
        <a href="${getCampaignLinkBase()}/campaign/${campaign.id}">Kampanyayı görüntüle</a>
      </li>`;
    })
    .join("");

  return `<p>Merhaba, bütçenize uygun yeni kampanyalar bulundu:</p><ul>${list}</ul><p>Sevgiler,<br/>EmlakAI</p>`;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const summary = {
    checked: 0,
    notified: 0,
    errors: [] as string[]
  };

  try {
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json({ checked: 0, notified: 0, errors: ["RESEND_API_KEY missing"] }, { status: 500 });
    }

    const supabase = getSupabaseAdmin();
    const resend = new Resend(process.env.RESEND_API_KEY);

    const { data: alerts, error: alertsError } = await supabase
      .from("price_alerts")
      .select("id, email, city, max_budget, room_type, campaign_type")
      .eq("is_active", true);

    if (alertsError) {
      throw new Error(`Failed to fetch alerts: ${alertsError.message}`);
    }

    const typedAlerts = (alerts ?? []) as PriceAlert[];
    summary.checked = typedAlerts.length;

    for (const alert of typedAlerts) {
      try {
        let query = supabase
          .from("campaigns")
          .select("id, title, city, price")
          .eq("is_active", true)
          .lte("price", Number(alert.max_budget))
          .order("price", { ascending: true })
          .limit(5);

        if (alert.city && alert.city !== "all") {
          query = query.eq("city", alert.city);
        }
        if (alert.room_type && alert.room_type !== "all") {
          query = query.eq("room_type", alert.room_type);
        }
        if (alert.campaign_type && alert.campaign_type !== "all") {
          query = query.eq("campaign_type", alert.campaign_type);
        }

        const { data: campaigns, error: campaignError } = await query;
        if (campaignError) {
          summary.errors.push(`Alert ${alert.id}: ${campaignError.message}`);
          continue;
        }

        const matching = (campaigns ?? []) as CampaignRow[];
        if (matching.length === 0) continue;

        const { error: mailError } = await resend.emails.send({
          from: "EmlakAI <onboarding@resend.dev>",
          to: alert.email,
          subject: "EmlakAI: Bütçenize Uygun Kampanya Bulundu! 🏠",
          html: buildEmailHtml(matching)
        });

        if (mailError) {
          summary.errors.push(`Alert ${alert.id}: ${mailError.message}`);
          continue;
        }

        summary.notified += 1;
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unknown alert check error";
        summary.errors.push(`Alert ${alert.id}: ${message}`);
      }
    }

    return NextResponse.json(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : "check-alerts failed";
    return NextResponse.json(
      { checked: summary.checked, notified: summary.notified, errors: [...summary.errors, message] },
      { status: 500 }
    );
  }
}
