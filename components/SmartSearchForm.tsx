"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MatchRequestPayload } from "@/types";
import { formatCurrencyTRY } from "@/lib/campaigns";
import { Bot, Sparkles, MapPin, Calculator, TrendingUp } from "lucide-react";

export default function SmartSearchForm() {
    const router = useRouter();

    const [prompt, setPrompt] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSearching, setIsSearching] = useState(false);

    // Arkaplanda API Match'e gidecek payload
    const [inferredData, setInferredData] = useState<Partial<MatchRequestPayload> | null>(null);
    const [error, setError] = useState<string | null>(null);

    // 1. Aşama: Groq ile kullanıcının niyetini anla
    const handleAnalyzePrompt = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim()) return;

        setIsProcessing(true);
        setError(null);
        setInferredData(null);

        try {
            const res = await fetch("/api/smart-search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ query: prompt })
            });

            if (!res.ok) throw new Error("Cümle anlaşılamadı, lütfen tekrar deneyin.");

            const { data } = await res.json();
            setInferredData(data);

            // 2. Aşama: Anlaşılan veriyle gerçek eşleştirmeyi yap
            await executeMatchSearch(data);

        } catch (err: any) {
            setError(err.message || "Beklenmeyen hata");
            setIsProcessing(false);
        }
    };

    // 2. Aşama: Supabase + Groq Kampanya Eşleştirme API'sini çağır
    const executeMatchSearch = async (data: Partial<MatchRequestPayload>) => {
        setIsSearching(true);
        try {
            // Eksik verileri varsayılanlarla doldur (kullanıcı her şeyi yazmamış olabilir)
            const payload: MatchRequestPayload = {
                budget: data.budget || 5000000, // Varsayılan: 5M
                city: data.city || "İstanbul",
                purpose: (data.purpose as "Oturum" | "Yatırım") || "Oturum",
                roomType: data.roomType || "2+1",
                campaignType: (data.campaignType as any) || "all"
            };

            const res = await fetch("/api/match", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Kampanya araması başarısız oldu.");

            const resultData = await res.json();

            // Sonuçları localstorage'a atıp search sayfasına yönlendir (Mevcut yapı bu şekilde tasarlanmış)
            localStorage.setItem("emlakai_search_results", JSON.stringify(resultData.results ?? []));
            localStorage.setItem("emlakai_search_filters", JSON.stringify(payload));

            router.push("/search");
        } catch (err: any) {
            setError(err.message || "Arama sırasında hata oldu.");
            setIsSearching(false);
            setIsProcessing(false);
        }
    };

    const getPlaceholderText = () => {
        if (isSearching) return "Size uygun kampanyalar taranıyor...";
        if (isProcessing) return "Ne istediğiniz analiz ediliyor...";
        return "Örn: Cebimde 3 milyonum var, aylık 40 bin taksit ödeyebilirim. Pendik'te oturumluk ev arıyorum.";
    };

    return (
        <div className="w-full relative">
            <div className="glass-card rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl border border-white/30">

                {/* Dekoratif Arkaplan Blob'u */}
                <div className="absolute top-0 right-0 -m-20 h-40 w-40 rounded-full bg-clay/20 blur-3xl" />
                <div className="absolute bottom-0 left-0 -m-10 h-32 w-32 rounded-full bg-sand/30 blur-2xl" />

                <div className="relative mb-6 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-clay text-white shadow-inner">
                        <Bot size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-dark">Bana Ne Olur? Asistanı</h2>
                        <p className="text-sm text-dark/60">Siz derdinizi anlatın, gerisini AI halletsin.</p>
                    </div>
                </div>

                <form onSubmit={handleAnalyzePrompt} className="relative">
                    <div className="relative">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            disabled={isProcessing}
                            placeholder={getPlaceholderText()}
                            className="w-full resize-none rounded-2xl border-none bg-white p-5 pr-20 text-base shadow-inner outline-none focus:ring-2 focus:ring-clay/50 min-h-[140px] text-dark placeholder:text-dark/40"
                        />

                        <button
                            type="submit"
                            disabled={isProcessing || !prompt.trim()}
                            className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-xl bg-clay text-white transition-all hover:scale-105 hover:bg-clay/90 disabled:opacity-50 disabled:hover:scale-100 shadow-md"
                        >
                            {isProcessing ? (
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            ) : (
                                <Sparkles size={22} />
                            )}
                        </button>
                    </div>
                </form>

                {error && (
                    <p className="mt-3 text-sm text-red-500 animate-in fade-in slide-in-from-bottom-2">{error}</p>
                )}

            </div>

            {/* İpuçları Alanı */}
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
                <button onClick={() => setPrompt("İstanbul Maslak'ta minimum kira getirisi 30.000 TL olan 1+1 yatırımlık ev arıyorum.")} className="text-xs bg-white/60 backdrop-blur border border-white/40 px-3 py-1.5 rounded-full text-dark/70 hover:bg-white hover:text-dark transition">
                    "Maslak yatırımlık 1+1"
                </button>
                <button onClick={() => setPrompt("Bütçem 2.500.000 TL, İzmir veya Ankara'da yeni evli çift için oturumluk ev kampanyası bul.")} className="text-xs bg-white/60 backdrop-blur border border-white/40 px-3 py-1.5 rounded-full text-dark/70 hover:bg-white hover:text-dark transition">
                    "Yeni evliyiz İzmir'deyiz"
                </button>
                <button onClick={() => setPrompt("Vade farksız 36 ay taksit yapan müteahhit kampanyaları var mı?")} className="text-xs bg-white/60 backdrop-blur border border-white/40 px-3 py-1.5 rounded-full text-dark/70 hover:bg-white hover:text-dark transition">
                    "Sıfır faiz müteahhit evleri"
                </button>
            </div>
        </div>
    );
}
