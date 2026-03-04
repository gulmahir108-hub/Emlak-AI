"use client";

import { useState } from "react";
import { MessageSquareText, Copy, Check, Loader2, Sparkles } from "lucide-react";
import { CampaignWithMatch, Campaign } from "@/types";

interface NegotiationAssistantProps {
    campaign: Campaign | CampaignWithMatch;
}

export default function NegotiationAssistant({ campaign }: NegotiationAssistantProps) {
    const [customNote, setCustomNote] = useState("");
    const [isGenerating, setIsGenerating] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        setIsGenerating(true);
        setError(null);
        setMessage(null);
        setCopied(false);

        try {
            const res = await fetch("/api/negotiate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    campaignName: campaign.title,
                    price: campaign.price,
                    city: campaign.city,
                    sellerType: campaign.campaign_type,
                    customNote
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Mesaj üretilirken bir hata oluştu.");
            }

            setMessage(data.message);
        } catch (err: any) {
            setError(err.message || "Bilinmeyen bir iletişim hatası.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCopy = () => {
        if (!message) return;
        navigator.clipboard.writeText(message);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="glass-card mt-6 overflow-hidden rounded-2xl shadow-soft">
            <div className="flex items-center justify-between border-b border-dark/5 bg-clay/5 p-4 md:p-6">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-clay text-white shadow-sm">
                        <Sparkles size={20} />
                    </div>
                    <div>
                        <h3 className="font-[var(--font-playfair)] text-xl font-semibold text-dark">AI Pazarlık Asistanı</h3>
                        <p className="text-xs text-dark/70">Satıcıya göndermek için profesyonel ve ikna edici bir mesaj üretin.</p>
                    </div>
                </div>
            </div>

            <div className="p-4 md:p-6">
                {!message ? (
                    <div className="flex flex-col gap-4">
                        <div>
                            <label htmlFor="custom-note" className="mb-1 block text-sm font-medium text-dark/80">
                                Eklemek İstediğiniz Özel Not (Opsiyonel)
                            </label>
                            <textarea
                                id="custom-note"
                                placeholder="Örn: Nakit alım yapacağım, tapu harcını ortak ödeyelim..."
                                rows={2}
                                value={customNote}
                                onChange={(e) => setCustomNote(e.target.value)}
                                className="w-full resize-none rounded-xl border border-clay/20 bg-white p-3 text-sm focus:border-clay focus:outline-none focus:ring-1 focus:ring-clay"
                            />
                        </div>

                        {error && <p className="text-sm text-red-500">{error}</p>}

                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-dark px-4 py-3 text-sm font-medium text-white transition hover:bg-dark/90 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {isGenerating ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" /> Yapay Zeka Metni Yazıyor...
                                </>
                            ) : (
                                <>
                                    <MessageSquareText size={18} /> WhatsApp Mesajı Oluştur
                                </>
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="animate-in slide-in-from-bottom-2 fade-in duration-300">
                        <div className="relative rounded-xl border border-clay/20 bg-white p-5 pr-12 shadow-inner">
                            <p className="whitespace-pre-wrap text-sm leading-relaxed text-dark/90">
                                {message}
                            </p>

                            <button
                                onClick={handleCopy}
                                className="absolute right-3 top-3 rounded-lg p-2 text-clay transition hover:bg-clay/10"
                                title="Kopyala"
                            >
                                {copied ? <Check size={20} className="text-green-600" /> : <Copy size={20} />}
                            </button>
                        </div>

                        <div className="mt-4 flex gap-3">
                            <button
                                onClick={() => {
                                    setMessage(null);
                                    setCustomNote("");
                                }}
                                className="w-full rounded-xl border border-dark/20 px-4 py-2.5 text-sm font-medium text-dark transition hover:bg-dark/5"
                            >
                                Yeniden Üret
                            </button>

                            <a
                                href={`https://wa.me/?text=${encodeURIComponent(message)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#20bd5a]"
                            >
                                <MessageSquareText size={18} /> WhatsApp'tan Gönder
                            </a>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
