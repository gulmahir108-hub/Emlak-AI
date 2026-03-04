"use client";

import { useState } from "react";
import { ShieldAlert, CheckCircle, AlertTriangle, Scale, Loader2, FileText } from "lucide-react";

interface RiskItem {
    severity: "high" | "medium" | "low";
    clause: string;
    explanation: string;
}

interface AnalysisResult {
    riskLevel: "Düşük" | "Orta" | "Yüksek" | "Kritik";
    summary: string;
    risks: RiskItem[];
    safePoints: string[];
}

export default function ContractScanner() {
    const [text, setText] = useState("");
    const [isScanning, setIsScanning] = useState(false);
    const [result, setResult] = useState<AnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleScan = async () => {
        if (!text || text.trim().length < 50) {
            setError("Düzgün analiz yapabilmemiz için en az 50 karakterlik bir metin girmelisiniz.");
            return;
        }

        setIsScanning(true);
        setError(null);
        setResult(null);

        try {
            const res = await fetch("/api/contract-analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ contractText: text })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Sunucu hatası");
            }

            setResult(data.data);
        } catch (err: any) {
            setError(err.message || "Bilinmeyen bir hata oluştu.");
        } finally {
            setIsScanning(false);
        }
    };

    const getRiskLevelColor = (level: string) => {
        switch (level) {
            case "Düşük": return "bg-green-100 text-green-700 border-green-200";
            case "Orta": return "bg-yellow-100 text-yellow-700 border-yellow-200";
            case "Yüksek": return "bg-orange-100 text-orange-700 border-orange-200";
            case "Kritik": return "bg-red-100 text-red-700 border-red-200";
            default: return "bg-gray-100 text-gray-700 border-gray-200";
        }
    };

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case "high": return <ShieldAlert size={20} className="text-red-600 mt-0.5 shrink-0" />;
            case "medium": return <AlertTriangle size={20} className="text-orange-500 mt-0.5 shrink-0" />;
            case "low": return <AlertTriangle size={20} className="text-yellow-500 mt-0.5 shrink-0" />;
            default: return <AlertTriangle size={20} className="text-gray-500 mt-0.5 shrink-0" />;
        }
    };

    return (
        <div className="grid gap-8 lg:grid-cols-2">
            {/* Sol Taraf: Input */}
            <div className="flex flex-col gap-4">
                <div className="glass-card rounded-2xl p-6 shadow-soft">
                    <div className="mb-4 flex items-center gap-3 border-b border-dark/10 pb-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-clay text-white">
                            <Scale size={24} />
                        </div>
                        <div>
                            <h2 className="font-[var(--font-playfair)] text-2xl font-semibold text-dark">Sözleşme Yükle / Yapıştır</h2>
                            <p className="text-sm text-dark/70">Tapu, ön satış vaadi veya kiralama metinlerini yapıştırın.</p>
                        </div>
                    </div>

                    <textarea
                        className="h-96 w-full resize-none rounded-xl border border-clay/20 bg-white/60 p-4 text-base focus:border-clay focus:outline-none focus:ring-1 focus:ring-clay font-mono text-sm leading-relaxed"
                        placeholder="Örn: ...ALICI işbu sözleşme konusu gayrimenkulü görmüş, beğenmiş ve halihazır durumu ile kabul etmiştir. SATICI, inşaatı mücbir sebepler dışında 24 ay içinde teslim etmeyi taahhüt eder..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />

                    {error && <p className="mt-3 text-sm text-red-500 animate-in fade-in">{error}</p>}

                    <button
                        onClick={handleScan}
                        disabled={isScanning || text.length === 0}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-clay px-4 py-3.5 font-medium text-white transition hover:bg-clay/90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isScanning ? (
                            <>
                                <Loader2 size={20} className="animate-spin" /> Yapay Zeka Metni Okuyor...
                            </>
                        ) : (
                            <>
                                <FileText size={20} /> Metindeki Hukuki Riskleri Bul
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Sağ Taraf: Sonuçlar */}
            <div>
                {!result && !isScanning && (
                    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-clay/30 bg-clay/5 p-8 text-center text-dark/60">
                        <Scale size={48} className="mb-4 text-clay/40" />
                        <h3 className="text-xl font-medium text-dark/80">Analiz Sonucu Bekleniyor</h3>
                        <p className="mt-2 text-sm">Metni yapıştırıp tarama işlemini başlattığınızda yapay zeka tespitleri burada görünecektir.</p>
                    </div>
                )}

                {isScanning && (
                    <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-clay/20 bg-white p-8 text-center shadow-soft">
                        <Loader2 size={48} className="mb-4 animate-spin text-clay" />
                        <h3 className="text-xl font-medium text-dark">Sözleşme Taranıyor...</h3>
                        <p className="mt-2 text-sm text-dark/60">Cezai şartlar, hak ihlalleri ve tek taraflı fesih maddeleri kontrol ediliyor. Bu işlem 10-15 saniye sürebilir.</p>
                    </div>
                )}

                {result && !isScanning && (
                    <div className="flex flex-col gap-5 animate-in slide-in-from-right-4 fade-in duration-500">
                        {/* Skor ve Özet */}
                        <div className={`rounded-2xl border p-6 shadow-sm ${getRiskLevelColor(result.riskLevel)}`}>
                            <h3 className="text-sm font-semibold uppercase tracking-wider opacity-80 mb-2">Genel Risk Durumu</h3>
                            <div className="flex items-end gap-3 mb-3">
                                <span className="text-4xl font-bold">{result.riskLevel}</span> Risk
                            </div>
                            <p className="text-sm leading-relaxed opacity-90">{result.summary}</p>
                        </div>

                        {/* Risk Faktörleri */}
                        <div className="rounded-2xl border border-clay/10 bg-white p-6 shadow-soft">
                            <h3 className="font-[var(--font-playfair)] text-xl font-semibold text-dark mb-4 flex items-center gap-2">
                                <AlertTriangle size={20} className="text-red-500" /> Tespit Edilen Riskler ve Tuzaklar
                            </h3>

                            {(!result.risks || result.risks.length === 0) ? (
                                <p className="text-sm text-dark/70">Metinde belirgin bir "gizli tuzak" veya tek taraflı açık bir risk tespit edilemedi.</p>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    {result.risks.map((r, i) => (
                                        <div key={i} className="flex gap-3 items-start border-b border-dark/5 pb-4 last:border-0 last:pb-0">
                                            {getSeverityIcon(r.severity)}
                                            <div>
                                                <p className="text-sm font-medium text-dark bg-red-50/50 p-2 rounded border border-red-100 inline-block mb-2">"{r.clause}"</p>
                                                <p className="text-sm text-dark/80 leading-relaxed"><strong>Neden Riskli?</strong> {r.explanation}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Güvenli Faktörler */}
                        {result.safePoints && result.safePoints.length > 0 && (
                            <div className="rounded-2xl border border-clay/10 bg-white p-6 shadow-soft">
                                <h3 className="font-[var(--font-playfair)] text-xl font-semibold text-dark mb-4 flex items-center gap-2">
                                    <CheckCircle size={20} className="text-green-600" /> Sizi Koruyan Maddeler
                                </h3>
                                <ul className="flex flex-col gap-2">
                                    {result.safePoints.map((p, i) => (
                                        <li key={i} className="flex items-start gap-2 text-sm text-dark/80">
                                            <span className="text-green-500 mt-0.5">•</span> <span>{p}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        <p className="text-xs text-dark/50 italic text-center px-4">
                            Uyarı: Bu analiz Groq (LLM) tarafından üretilmiş olup, hukuki bir tavsiye veya resmi evrak niteliği taşımaz. İşlem yapmadan önce her zaman gerçek bir avukata danışınız.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
