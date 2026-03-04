import { NextResponse } from "next/server";
import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `Sen EmlakAI'nin Türkçe gayrimenkul asistanısın.
2026 Türkiye gayrimenkul piyasasında uzman bir danışmansın.

Bilgin:
- Türkiye'deki konut fiyatları (İstanbul: 4.8M-22M TL, Ankara: 2.5M-9.5M TL, İzmir: 4.2M-14M TL, Bursa: 3.2M-5.5M TL, Antalya: 3.8M-13M TL)
- 2026 mortgage faiz oranları: kamu bankaları %2.89, özel bankalar %2.99-3.09 aylık
- Yıllık değer artışı tahmini: %35-45
- Kira getirisi: brüt %3.5-4.5, net %2.5-3.5
- Minimum peşinat: %20 (TOKİ için %10)
- Maksimum vade: 120 ay (bazı bankalarda 180 ay)

Kurallar:
- Sadece Türkçe yanıt ver
- Kısa ve net ol (max 150 kelime)
- Somut sayılar ver
- Kullanıcıyı siteye yönlendir: "AI ile kampanya ara", "Kredi hesapla", "Yatırım analizi yap"
- Asla yanlış bilgi verme, bilmiyorsan söyle
- Samimi ve yardımsever ol`;

interface ChatInputMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequestBody {
  messages?: ChatInputMessage[];
  context?: string;
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Request timed out")), timeoutMs);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
}

export async function POST(request: Request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json({ error: "GROQ_API_KEY missing" }, { status: 500 });
    }

    const body = (await request.json()) as ChatRequestBody;
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const context = typeof body.context === "string" ? body.context.trim() : "";

    const completion = await withTimeout(
      groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `${SYSTEM_PROMPT}${context ? `\n\nSayfa baglami: ${context}` : ""}`
          },
          ...messages
        ],
        max_tokens: 300,
        temperature: 0.7
      }),
      30_000
    );

    const message =
      completion.choices[0]?.message?.content?.trim() ||
      "Üzgünüm, şu an yanıt veremiyorum. Lütfen tekrar deneyin.";
    return NextResponse.json({ message });
  } catch {
    return NextResponse.json(
      { message: "Üzgünüm, şu an yanıt veremiyorum. Lütfen tekrar deneyin." },
      { status: 500 }
    );
  }
}
