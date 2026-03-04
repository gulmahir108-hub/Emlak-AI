import { NextResponse } from "next/server";
import { CalculateRequestPayload } from "@/types";
import { groq } from "@/lib/groq";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as CalculateRequestPayload;
    const { price, downPaymentPercent, interestRate, months } = payload;

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(downPaymentPercent) ||
      !Number.isFinite(interestRate) ||
      !Number.isFinite(months) ||
      price <= 0 ||
      months <= 0 ||
      downPaymentPercent < 0 ||
      interestRate < 0
    ) {
      return NextResponse.json({ error: "Eksik veya hatalı parametreler." }, { status: 400 });
    }

    const downPayment = (price * downPaymentPercent) / 100;
    const loanAmount = price - downPayment;
    const monthlyRate = interestRate / 100;
    const monthlyPayment =
      monthlyRate === 0
        ? loanAmount / months
        : (loanAmount * (monthlyRate * (1 + monthlyRate) ** months)) / ((1 + monthlyRate) ** months - 1);
    const totalPayment = monthlyPayment * months;
    const totalInterest = totalPayment - loanAmount;

    // Kira çarpanı ve projeksiyonları
    const estimatedRent = price * 0.0035; // Ortalama 285 kira çarpanı (Türkiye ort.)
    const fiveYearValue = price * 2.5; // Ortalama gayrimenkul değerlenmesi 
    const roiMonths = Math.round(price / estimatedRent);

    // AI Değerlendirmesi
    let aiRecommendation = "Bu finansal tablo için AI yorumu oluşturulamadı.";
    let investmentScore = 50;

    try {
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: `Sen acımasız ama dürüst bir Türk gayrimenkul ve finans uzmanısın. Kullanıcının girdiği ev alma senaryosunun finansal mantığını analiz et.
Parametreler: Fiyat, Peşinat, Kredi Tutarı, Faiz, Vade, Aylık Taksit, Amortisman Süresi (ROI), Toplam Geri Ödeme.
Amortisman 200 ayın altındaysa MÜKEMMEL (Skor 85-100), 200-260 arası İYİ (65-84), 260-320 NORMAL (45-64), 320 sonrasına RİSKLİ/Kötü (0-44) puan ver. Faizi de göz önünde bulundur (Örn faiz %3 üstündeyse puanı kır).
Açıklamayı çok net, kısa ve insan dilinde yap. "Ev kendini X yılda amorti ediyor, kredi faizi çok yüksek, bence peşinatı artırın" gibi tavsiyeler ver.

Sadece şu JSON formatında dön:
{
  "score": number, // 0-100 arası fırsat puanı
  "recommendation": string // Tek, vurucu bir paragraf tavsiye (emoji kullanabilirsin)
}`
          },
          {
            role: "user",
            content: JSON.stringify({
              fiyat: price,
              pesinat: downPayment,
              kredi_tutari: loanAmount,
              faiz_orani: interestRate,
              vade_ay: months,
              aylik_taksit: monthlyPayment,
              toplam_geri_odeme: totalPayment + downPayment,
              amortisman_ayi: roiMonths
            })
          }
        ]
      });

      const modelOutput = completion.choices[0]?.message?.content?.trim() || "{}";
      const jsonMatch = modelOutput.match(/\{[\s\S]*\}/);
      const parsedAi = JSON.parse(jsonMatch ? jsonMatch[0] : "{}");

      if (parsedAi.score) investmentScore = parsedAi.score;
      if (parsedAi.recommendation) aiRecommendation = parsedAi.recommendation;

    } catch (e) {
      console.error("AI Investment Error", e);
    }

    return NextResponse.json({
      downPayment,
      loanAmount,
      monthlyRate,
      monthlyPayment,
      totalPayment,
      totalInterest,
      estimatedRent,
      fiveYearValue,
      roiMonths,
      investmentScore,
      aiRecommendation
    });
  } catch {
    return NextResponse.json({ error: "Hesaplama sırasında hata oluştu." }, { status: 500 });
  }
}

