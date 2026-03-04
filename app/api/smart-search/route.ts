import { NextResponse } from "next/server";
import { groq } from "@/lib/groq";

export async function POST(request: Request) {
    try {
        const { query } = await request.json();

        if (!query || typeof query !== "string") {
            return NextResponse.json({ error: "Lütfen geçerli bir arama metni girin." }, { status: 400 });
        }

        const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            temperature: 0.1,
            messages: [
                {
                    role: "system",
                    content: `Sen bir profesyonel gayrimenkul veri çıkarma asistanısın. 
Kullanıcının girdiği serbest metinden şu parametreleri çıkar ve SADECE JSON formatında döndür:
- budget (number): Kullanıcının bütçesi (Eğer "milyon" geçiyorsa sayısal değere çevir. Örn: 3 milyon = 3000000. Yoksa null)
- city (string): Şehir adı (İstanbul, Ankara vs. Yoksa null)
- purpose (string): "Oturum" veya "Yatırım" (Yoksa null)
- roomType (string): Oda sayısı (1+1, 2+1, 3+1 vs. Yoksa null)
- campaignType (string): "developer" (müteahhit/proje), "bank" (banka kredisi) veya "all". (Yoksa null)

Eğer kullanıcı bütçe belirtmemişse bile tahmin etmeye çalışma, null bırak.

JSON FORMATI:
{
  "budget": number | null,
  "city": string | null,
  "purpose": string | null,
  "roomType": string | null,
  "campaignType": string | null
}
`
                },
                {
                    role: "user",
                    content: query
                }
            ]
        });

        const modelOutput = completion.choices[0]?.message?.content?.trim() || "{}";

        // Güvenli JSON parse
        let parsedData;
        try {
            const jsonMatch = modelOutput.match(/\{[\s\S]*\}/);
            parsedData = JSON.parse(jsonMatch ? jsonMatch[0] : modelOutput);
        } catch {
            parsedData = {};
        }

        // Default yedekleme (Eksik parametreleri varsayılan değerlerle doldurabilir veya aynen UI'a bırakabiliriz)
        // Şimdilik UI'ın bu parametreleri set etmesine izin verecek şekilde ham datayı dönüyoruz.
        return NextResponse.json({
            success: true,
            data: parsedData
        });

    } catch (error) {
        console.error("Smart Search API Error:", error);
        return NextResponse.json({ error: "AI metin işleme sırasında hata oluştu." }, { status: 500 });
    }
}
