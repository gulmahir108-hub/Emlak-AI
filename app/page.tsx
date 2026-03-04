import SmartSearchForm from "@/components/SmartSearchForm";
import CampaignCard from "@/components/CampaignCard";
import { getActiveCampaigns } from "@/lib/campaigns";

export default async function HomePage() {
  const campaigns = await getActiveCampaigns(4).catch(() => []);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
      <section className="grid items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-clay/20 bg-clay/5 px-4 py-1.5 w-max">
            <span className="flex h-2 w-2 rounded-full bg-clay animate-pulse"></span>
            <p className="text-xs font-semibold uppercase tracking-widest text-clay">AI Destekli Platform</p>
          </div>
          <h1 className="mt-6 font-[var(--font-playfair)] text-5xl leading-tight text-dark md:text-6xl lg:text-[4rem]">
            Sadece Ne İstediğini Söyle,<br /> <span className="text-clay italic">Gerisini Bize Bırak.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-dark/70 leading-relaxed">
            Klasik filtrelerle uğraşma. Bütçeni, hayalindeki evi veya yatırım hedefini yaz;
            Türkiye'nin ilk emlak yapay zekası sana en uygun fırsatları saniyeler içinde çıkarsın.
          </p>
        </div>

        <div className="relative w-full max-w-md mx-auto lg:max-w-none">
          <SmartSearchForm />
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-[var(--font-playfair)] text-3xl font-semibold text-dark">Öne Çıkan Kampanyalar</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      </section>
    </main>
  );
}
