import { ShieldCheck, Crosshair, AlertTriangle, TrendingUp } from "lucide-react";

interface InvestmentScoreProps {
    score: number;
    roiMonths: number;
    aiRecommendation: string;
}

export default function InvestmentScore({ score, roiMonths, aiRecommendation }: InvestmentScoreProps) {
    let scoreColor = "text-clay border-clay/30 bg-clay/5";
    let Icon = TrendingUp;
    let label = "Normal Seviye";

    if (score >= 80) {
        scoreColor = "text-emerald-700 border-emerald-500/30 bg-emerald-500/10";
        Icon = ShieldCheck;
        label = "Mükemmel Fırsat";
    } else if (score >= 60) {
        scoreColor = "text-blue-700 border-blue-500/30 bg-blue-500/10";
        Icon = Crosshair;
        label = "İyi Yatırım";
    } else if (score < 45) {
        scoreColor = "text-red-700 border-red-500/30 bg-red-500/10";
        Icon = AlertTriangle;
        label = "Riskli Alım";
    }

    const roiYears = Math.floor(roiMonths / 12);
    const roiRemainingMonths = roiMonths % 12;

    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-clay/10 bg-gradient-to-br from-white to-sand/20 p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <h4 className="font-[var(--font-playfair)] text-xl font-semibold text-dark">AI Yatırım Analizi</h4>
                <div className={`flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${scoreColor}`}>
                    <Icon size={16} />
                    <span>{label} ({score}/100)</span>
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
                <div className="flex flex-col justify-center rounded-xl bg-white p-4 shadow-inner">
                    <span className="text-xs font-semibold uppercase tracking-wider text-dark/50">Amortisman Süresi</span>
                    <span className="mt-1 text-2xl font-bold text-dark">{roiYears} Yıl {roiRemainingMonths > 0 ? `${roiRemainingMonths} Ay` : ''}</span>
                    <span className="mt-1 text-xs text-dark/70">Aylık bölge ortalamasına göre tahmini süre.</span>
                </div>

                <div className="flex flex-col justify-center rounded-xl bg-white/50 p-4 border border-white">
                    <span className="text-xs font-semibold uppercase tracking-wider text-dark/50">Yapay Zeka Yorumu</span>
                    <p className="mt-2 text-sm text-dark/90 italic leading-relaxed">
                        &ldquo;{aiRecommendation}&rdquo;
                    </p>
                </div>
            </div>
        </div>
    );
}
