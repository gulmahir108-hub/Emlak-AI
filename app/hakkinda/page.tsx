import Link from "next/link";

const howItWorks = [
  {
    icon: "🔍",
    title: "İhtiyaçlarını Gir",
    text: "Şehir, bütçe, oda sayısı ve amacını belirt."
  },
  {
    icon: "🤖",
    title: "AI Analiz Eder",
    text: "Groq AI binlerce kampanyayı senin için analiz eder ve en uygunları sıralar."
  },
  {
    icon: "📊",
    title: "Karşılaştır",
    text: "Kampanyaları ve banka kredilerini yan yana karşılaştır."
  },
  {
    icon: "🏠",
    title: "Karar Ver",
    text: "Senaryo hesaplamaları ile bilinçli karar ver, favorile ve takip et."
  }
];

const features = [
  {
    icon: "✦",
    title: "Ücretsiz",
    text: "Tüm özellikler tamamen ücretsiz"
  },
  {
    icon: "⚡",
    title: "Hızlı",
    text: "Saniyeler içinde AI eşleştirme"
  },
  {
    icon: "🔒",
    title: "Güvenli",
    text: "Supabase ile güvenli kimlik doğrulama"
  },
  {
    icon: "🎯",
    title: "Kişisel",
    text: "Bütçene özel kampanya önerileri"
  },
  {
    icon: "📱",
    title: "Her Cihazda",
    text: "Mobil uyumlu tasarım"
  },
  {
    icon: "🏦",
    title: "Kapsamlı",
    text: "Müteahhit ve banka kampanyaları bir arada"
  }
];

const technologies = ["Next.js 14", "TypeScript", "Tailwind CSS", "Groq AI", "Supabase", "Vercel"];

export default function HakkindaPage() {
  return (
    <main className="pt-16">
      <section className="bg-cream px-4 py-16 md:px-6 md:py-20">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-clay">✦ Biz Kimiz?</p>
          <h1 className="mt-4 font-[var(--font-playfair)] text-5xl font-semibold leading-tight text-dark md:text-6xl">
            EmlakAI Hakkında
          </h1>
          <p className="mt-4 max-w-3xl text-lg text-dark/80">
            Türkiye&apos;nin ilk yapay zeka destekli gayrimenkul kampanya platformu
          </p>
        </div>
      </section>

      <section className="bg-dark px-4 py-14 text-cream md:px-6 md:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-[var(--font-playfair)] text-4xl font-semibold">Misyonumuz</h2>
          <p className="mt-5 max-w-4xl text-base leading-relaxed text-cream/85 md:text-lg">
            EmlakAI, ev sahibi olmak isteyen bireylerin binlerce kampanya arasında kaybolmadan, bütçelerine ve
            ihtiyaçlarına en uygun gayrimenkul fırsatını bulmasını sağlamak için kurulmuştur. Yapay zeka teknolojisini
            gayrimenkul sektörüyle buluşturarak ev alma sürecini şeffaf, hızlı ve akıllı hale getiriyoruz.
          </p>
        </div>
      </section>

      <section className="bg-cream px-4 py-14 md:px-6 md:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-[var(--font-playfair)] text-4xl font-semibold text-dark">Nasıl Çalışır?</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {howItWorks.map((item) => (
              <article key={item.title} className="glass-card rounded-2xl p-5 shadow-soft">
                <p className="text-2xl">{item.icon}</p>
                <h3 className="mt-3 font-[var(--font-playfair)] text-2xl font-semibold text-dark">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-dark/80">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-dark px-4 py-14 text-cream md:px-6 md:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-[var(--font-playfair)] text-4xl font-semibold">Neden EmlakAI?</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-cream/20 bg-[rgba(245,240,232,0.08)] p-5 backdrop-blur-sm"
              >
                <p className="text-2xl">{feature.icon}</p>
                <h3 className="mt-3 font-[var(--font-playfair)] text-2xl font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-cream/80">{feature.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-cream px-4 py-14 md:px-6 md:py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="font-[var(--font-playfair)] text-4xl font-semibold text-dark">Teknolojilerimiz</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {technologies.map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-clay/30 bg-white/80 px-4 py-2 text-sm font-medium text-dark"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-dark px-4 py-16 text-cream md:px-6 md:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-[var(--font-playfair)] text-4xl font-semibold">Hemen Başla</h2>
          <p className="mt-4 text-base text-cream/80 md:text-lg">
            Hayalindeki evi bulmak için AI destekli arama motorumuzu dene.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="rounded-lg bg-clay px-5 py-3 font-medium text-white transition hover:bg-clay/90">
              Kampanya Ara →
            </Link>
            <Link
              href="/karsilastir"
              className="rounded-lg border border-cream px-5 py-3 font-medium text-cream transition hover:bg-cream hover:text-dark"
            >
              Kredi Karşılaştır →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
