# EmlakAI

EmlakAI, Next.js 14 App Router, TypeScript, Tailwind CSS, Supabase ve Groq (llama-3.3-70b-versatile) ile geliştirilmiş AI destekli gayrimenkul kampanya platformudur.

## Özellikler

- AI kampanya eşleştirme (`/api/match`)
- Finansal hesaplama servisi (`/api/calculate`)
- Kampanya arama ve listeleme
- Kampanya detay ve kredi simülasyonu
- Supabase Auth ile favorilere ekleme
- Mobil uyumlu Türkçe arayüz

## Teknolojiler

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Groq SDK
- Supabase (PostgreSQL + Auth)

## Kurulum

1. Projeyi klonlayın ve klasöre girin:

```bash
git clone <repo-url>
cd emlak-ai
```

2. Bağımlılıkları yükleyin:

```bash
npm install
```

3. Ortam değişkenlerini oluşturun:

```bash
copy .env.example .env.local
```

`.env.local` dosyasını doldurun:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
GROQ_API_KEY=...
```

4. Supabase SQL Editor içinde [`supabase-schema.sql`](/c:/Users/EGE/Desktop/emlak-ai/supabase-schema.sql) dosyasını çalıştırın.

5. Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

6. Tarayıcıdan açın:

```text
http://localhost:3000
```

## API Kullanımı

### `POST /api/match`

İstek:

```json
{
  "budget": 3500000,
  "city": "İstanbul",
  "purpose": "Yatırım",
  "roomType": "2+1",
  "campaignType": "developer"
}
```

Dönüş:

```json
{
  "results": [
    {
      "id": "uuid",
      "title": "...",
      "match_score": 92,
      "match_reason": "..."
    }
  ]
}
```

### `POST /api/calculate`

İstek:

```json
{
  "price": 4200000,
  "downPaymentPercent": 20,
  "interestRate": 0.89,
  "months": 120
}
```

Dönüş:

```json
{
  "downPayment": 840000,
  "loanAmount": 3360000,
  "monthlyRate": 0.0089,
  "monthlyPayment": 45895.77,
  "totalPayment": 5507492.4,
  "totalInterest": 2147492.4,
  "estimatedRent": 16800,
  "fiveYearValue": 7056000
}
```

## Notlar

- Favori işlemleri için kullanıcı giriş yapmalıdır.
- Supabase tarafında RLS politikaları `supabase-schema.sql` içinde tanımlıdır.
- AI değerlendirmesi Groq model çıktısına göre dinamik olarak değişebilir.
