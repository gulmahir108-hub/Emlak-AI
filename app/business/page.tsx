import Link from "next/link";

const benefits = [
  {
    title: "Ücretsiz Kampanya Yayınla",
    description: "Projelerinizi ve kampanyalarınızı ücretsiz olarak listeleyin."
  },
  {
    title: "AI Destekli Eşleştirme",
    description: "Kampanyalarınız doğru kullanıcılarla yapay zeka ile buluşsun."
  },
  {
    title: "Binlerce Kullanıcıya Ulaş",
    description: "Aktif alıcı kitlesine görünür olun ve dönüşüm oranınızı artırın."
  }
];

export default function BusinessPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
      <section className="glass-card rounded-2xl p-8 shadow-soft">
        <h1 className="font-[var(--font-playfair)] text-5xl font-semibold text-dark md:text-6xl">
          İşletmeniz İçin EmlakAI
        </h1>
        <p className="mt-4 max-w-3xl text-dark/80">
          EmlakAI Business ile kampanyalarınızı yayınlayın, performansınızı takip edin ve doğru alıcılara hızla ulaşın.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {benefits.map((item) => (
            <article key={item.title} className="rounded-2xl border border-clay/20 bg-white/70 p-5">
              <h2 className="font-[var(--font-playfair)] text-2xl font-semibold text-dark">{item.title}</h2>
              <p className="mt-2 text-sm text-dark/80">{item.description}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/business/register" className="rounded-lg bg-clay px-5 py-3 font-medium text-white">
            Hemen Kaydol
          </Link>
          <Link href="/favorites" className="rounded-lg border border-dark px-5 py-3 font-medium text-dark">
            Giriş Yap
          </Link>
        </div>
      </section>
    </main>
  );
}
