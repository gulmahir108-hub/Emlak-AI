import { NextResponse } from "next/server";
import { groq } from "@/lib/groq";

export async function POST(request: Request) {
    try {
        const { contractText } = await request.json();

        if (!contractText || typeof contractText !== "string" || contractText.trim().length < 50) {
            return NextResponse.json(
                { error: "Lütfen analiz veya risk tespiti yapabilmemiz için yeterince uzun (en az 50 karakter) bir hukuki metin girin." },
                { status: 400 }
            );
        }

        if (contractText.length > 8000) {
            return NextResponse.json(
                { error: "Gönderilen metin çok uzun. Lütfen makul uzunlukta (parça parça) sözleşme metinleri yükleyin." },
                { status: 400 }
            );
        }

        const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            temperature: 0.1, // Daha kesin, hukuki, net sonuçlar için
            messages: [
                {
                    role: "system",
                    content: `Sen uzman bir Türk gayrimenkul hukuku danışmanısın. Amacın, bireysel ev alıcılarını müteahhit veya satıcılar karşısında korumaktır.
Kullanıcının gönderdiği sözleşme veya tapu metinlerini incele.

Şunlara özellikle dikkat et:
1. Alıcının aleyhine olan cezai şartlar,
2. Müteahhitin tek taraflı fesih veya teslim tarihini uzatma yetkileri,
3. Tapudaki ipotek, şerh, intifa veya haciz ihtimalleri,
4. Eksik, hukuken belirsiz ve riskli muğlak ifadeler.

Sonucu SADECE şu JSON yapısı ile döndür:
{
  "riskLevel": "Düşük" | "Orta" | "Yüksek" | "Kritik",
  "summary": "Metnin genel hukuki bağlamı hakkında tek cümlelik özet",
  "risks": [
    {
      "severity": "high" | "medium" | "low",
      "clause": "Riskli bulunan metin parçası (veya özeti)",
      "explanation": "Neden riskli olduğu ve alıcının ne yapması gerektiği"
    }
  ],
  "safePoints": [
    "Sözleşmede alıcıyı koruyan iyi/standart maddeler (varsa)"
  ]
}

Eğer metinde gayrimenkulle ilgili hiçbir şey yoksa (örneğin rastgele bir hikaye yazılmışsa) mantıklı bir risk tespiti yapma, history dön ve hata fırlat veya boş analiz dön.`
                },
                {
                    role: "user",
                    content: contractText
                }
            ]
        });

        const modelOutput = completion.choices[0]?.message?.content?.trim() || "{}";

        // JSON'ı temizle
        let parsedData;
        try {
            const jsonMatch = modelOutput.match(/\{[\s\S]*\}/);
            parsedData = JSON.parse(jsonMatch ? jsonMatch[0] : "{}");

            // Eğer groq saçmaladıysa default bir yapı kur
            if (!parsedData.riskLevel || !Array.isArray(parsedData.risks)) {
                throw new Error("Invalid format");
            }
        } catch {
            return NextResponse.json({ error: "Yapay zeka metni anlamlandıramadı. Daha net bir hukuki dil kullanın veya eksik paragraf girip girmediğinizi kontrol edin." }, { status: 422 });
        }

        return NextResponse.json({
            success: true,
            data: parsedData
        });

    } catch (error) {
        console.error("Contract Analysis API Error:", error);
        return NextResponse.json({ error: "Sözleşme analizi yapılamadı. Daha sonra tekrar deneyin." }, { status: 500 });
    }
}
