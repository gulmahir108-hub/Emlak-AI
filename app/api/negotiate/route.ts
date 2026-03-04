import { NextResponse } from "next/server";
import { groq } from "@/lib/groq";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { campaignName, price, city, sellerType, customNote } = body;

        if (!campaignName || !price || !city || !sellerType) {
            return NextResponse.json(
                { error: "Pazarlık mesajı oluşturmak için kampanya adı, fiyat, şehir ve satıcı tipi gereklidir." },
                { status: 400 }
            );
        }

        const sellerName = sellerType === "developer" ? "Müteahhit Firma" : "Satış Temsilcisi";
        let extraContext = "";
        if (customNote) {
            extraContext = `Kullanıcının satıcıya iletmek istediği özel not/durum: "${customNote}"`;
        }

        const completion = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            temperature: 0.7, // Biraz daha yaratıcı ve ikna edici olması için
            messages: [
                {
                    role: "system",
                    content: `Sen, Türkiye gayrimenkul piyasasına hakim, ikna kabiliyeti yüksek, kibar ama kararlı bir "Pazarlık Asistanı"sın.
Kullanıcının ${sellerName} ile WhatsApp veya e-posta üzerinden paylaşabileceği, rasyonel verilere dayanan, prop-tech (veri odaklı) argümanlar sunan bir pazarlık mesajı hazırlamalısın.

Mesaj şu tonlarda olmalı:
1. Kurumsal, nazik ama net (alıcının parası hazır, ciddi alıcı imajı).
2. "EmlakAI verilerine / bölge analizlerine göre" gibi cümleler kullanarak fiyat kırma talebini veriye dayandır (\`EmlakAI\` kelimesini mutlaka 1 kez geçir).
3. Doğrudan Whatsapp'tan kopyalanıp yapıştırılacak formatta olmalı (Merhaba, iyi çalışmalar... şeklinde başlasın).

Kullanıcı sana ilan bilgilerini verecek. Seçenek sunmadan sadece tek bir mükemmel, ikna edici metin üret.`
                },
                {
                    role: "user",
                    content: `İlan Adı: ${campaignName}
İlan Fiyatı: ${price} TL
Şehir: ${city}
Satıcı Tipi: ${sellerName}
${extraContext}

Lütfen bu bilgiler ışığında satıcıya gönderebileceğim etkili bir pazarlık (indirim talebi) mesajı yazar mısın? Sadece mesajın kendisini yaz, başka açıklama yapma.`
                }
            ]
        });

        const generatedMessage = completion.choices[0]?.message?.content?.trim();

        if (!generatedMessage) {
            throw new Error("Mesaj üretilemedi.");
        }

        return NextResponse.json({
            success: true,
            message: generatedMessage
        });

    } catch (error) {
        console.error("Negotiation API Error:", error);
        return NextResponse.json({ error: "Pazarlık mesajı oluşturulurken bir hata oluştu." }, { status: 500 });
    }
}
