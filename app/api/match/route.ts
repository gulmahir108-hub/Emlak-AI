import { NextResponse } from "next/server";
import { groq } from "@/lib/groq";
import { supabase } from "@/lib/supabase";
import { Campaign, CampaignMatch, MatchRequestPayload } from "@/types";

function extractJsonArray(content: string): CampaignMatch[] {
  const direct = content.trim();
  try {
    return JSON.parse(direct) as CampaignMatch[];
  } catch {
    const match = direct.match(/\[[\s\S]*\]/);
    if (!match) return [];
    try {
      return JSON.parse(match[0]) as CampaignMatch[];
    } catch {
      return [];
    }
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as MatchRequestPayload;
    const { budget, city, purpose, roomType, campaignType } = payload;

    if (!budget || budget <= 0) {
      return NextResponse.json({ error: "Geçerli bir bütçe girin." }, { status: 400 });
    }

    let query = supabase
      .from("campaigns")
      .select("*")
      .eq("is_active", true)
      .lte("price", budget)
      .order("price", { ascending: true });

    if (campaignType && campaignType !== "all") {
      query = query.eq("campaign_type", campaignType);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const campaigns = (data ?? []) as Campaign[];
    if (campaigns.length === 0) {
      return NextResponse.json({ results: [] });
    }

    const campaignSummary = campaigns.map((campaign) => ({
      id: campaign.id,
      title: campaign.title,
      city: campaign.city,
      price: campaign.price,
      room_type: campaign.room_type,
      campaign_type: campaign.campaign_type,
      interest_rate: campaign.interest_rate,
      max_installment_months: campaign.max_installment_months,
      down_payment_percent: campaign.down_payment_percent,
      delivery_date: campaign.delivery_date,
      area_sqm: campaign.area_sqm
    }));

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "Sen bir Türk gayrimenkul danışmanısın. Kullanıcının tercihlerine göre verilen kampanyaları analiz et. Her kampanya için 0-100 arası match_score ve kısa Türkçe match_reason ver. Sadece JSON array döndür: [{id, match_score, match_reason}]"
        },
        {
          role: "user",
          content: JSON.stringify({
            kullanici_tercihleri: { budget, city, purpose, roomType, campaignType },
            kampanyalar: campaignSummary
          })
        }
      ]
    });

    const modelOutput = completion.choices[0]?.message?.content ?? "[]";
    const matches = extractJsonArray(modelOutput);
    const matchMap = new Map(matches.map((item) => [item.id, item]));

    const enriched = campaigns
      .map((campaign) => {
        const score = matchMap.get(campaign.id);
        return {
          ...campaign,
          match_score: score?.match_score ?? 0,
          match_reason: score?.match_reason ?? "Model bu kampanya için ek yorum üretmedi."
        };
      })
      .sort((a, b) => b.match_score - a.match_score);

    return NextResponse.json({ results: enriched });
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI eşleştirme sırasında hata oluştu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
