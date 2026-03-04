import Link from "next/link";
import { notFound } from "next/navigation";
import CreditSimulator from "@/components/CreditSimulator";
import CampaignImage from "@/components/CampaignImage";
import RiskAnalysisCard from "@/components/RiskAnalysisCard";
import NegotiationAssistant from "@/components/NegotiationAssistant";
import { formatCurrencyTRY, getCampaignById } from "@/lib/campaigns";

interface CampaignDetailPageProps {
  params: { id: string };
}

export default async function CampaignDetailPage({ params }: CampaignDetailPageProps) {
  const campaign = await getCampaignById(params.id);

  if (!campaign) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl px-4 pb-10 pt-16 md:px-6">
      <Link
        href="/search"
        className="inline-block rounded-lg border border-dark px-4 py-2 text-sm hover:bg-dark hover:text-white"
      >
        Arama Sonuçlarına Dön
      </Link>

      <section className="mt-6">
        <CampaignImage
          imageUrl={campaign.image_url}
          city={campaign.city}
          title={campaign.title}
          className="h-64 w-full rounded-2xl"
        />
      </section>

      <section className="mt-6 glass-card rounded-2xl p-6">
        <h1 className="font-[var(--font-playfair)] text-4xl font-semibold">{campaign.title}</h1>
        <p className="mt-1 text-dark/75">{campaign.company}</p>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <p>
            <strong>Şehir:</strong> {campaign.city}
          </p>
          <p>
            <strong>Fiyat:</strong> {formatCurrencyTRY(campaign.price)}
          </p>
          <p>
            <strong>Oda Tipi:</strong> {campaign.room_type}
          </p>
          <p>
            <strong>Alan:</strong> {campaign.area_sqm} m²
          </p>
          <p>
            <strong>Kampanya Tipi:</strong> {campaign.campaign_type === "developer" ? "Müteahhit" : "Banka"}
          </p>
          <p>
            <strong>Faiz:</strong> %{campaign.interest_rate}
          </p>
          <p>
            <strong>Peşinat:</strong> %{campaign.down_payment_percent}
          </p>
          <p>
            <strong>Vade:</strong> {campaign.max_installment_months} ay
          </p>
          <p>
            <strong>Teslim:</strong> {campaign.delivery_date}
          </p>
        </div>

        <div className="mt-5">
          <h2 className="font-[var(--font-playfair)] text-2xl font-semibold">Açıklama</h2>
          <p className="mt-2 text-dark/80">
            {campaign.description ?? "Bu kampanya için özel ödeme planları ve esnek teslim avantajları sunulmaktadır."}
          </p>
        </div>
      </section>

      <section className="mt-6">
        <RiskAnalysisCard city={campaign.city} />
      </section>

      <section className="mt-6">
        <NegotiationAssistant campaign={campaign} />
      </section>

      <section className="mt-6">
        <CreditSimulator campaign={campaign} />
      </section>
    </main>
  );
}
