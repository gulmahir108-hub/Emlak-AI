import { AlertTriangle, MapPin, Building2, ShieldAlert } from "lucide-react";

interface RiskAnalysisCardProps {
    city: string;
    district?: string; // İleride eklenebilir
    buildingAgeDisplay?: string; // Sıfır, 5 yıllık vb.
}

// Şehirlere göre statik/mock risk skorlaması
const getRiskDataForCity = (cityName: string) => {
    const city = cityName.toLowerCase();

    if (city.includes("istanbul") || city.includes("i̇stanbul")) {
        return {
            score: 75,
            riskLevel: "Yüksek",
            groundType: "Bölgesel Değişken (Kaya/Alüvyon)",
            faultLineDistance: "< 20 km",
            description: "İstanbul, beklenen Marmara depremi sebebiyle yüksek riskli bölgededir. Seçilen kampanyadaki binaların yeni yönetmeliğe uygun (2018 Sonrası) olması hayati önem taşır."
        };
    }

    if (city.includes("izmir") || city.includes("i̇zmir") || city.includes("hatay") || city.includes("kahramanmaraş")) {
        return {
            score: 85,
            riskLevel: "Çok Yüksek",
            groundType: "Alüvyon / Kumlu",
            faultLineDistance: "< 10 km",
            description: "Birinci derece deprem bölgesidir. Zemin sıvılaşma riskine karşı fore kazık veya sismik izolatör teknolojisi kullanılıp kullanılmadığını müteahhitten mutlaka teyit ediniz."
        };
    }

    if (city.includes("ankara") || city.includes("konya") || city.includes("karaman")) {
        return {
            score: 20,
            riskLevel: "Düşük",
            groundType: "Sert Zemin / Karstik",
            faultLineDistance: "> 100 km",
            description: "Deprem açısından Türkiye'nin en güvenli bölgelerinden biridir. Yıkıcı sismik hareket beklenmemektedir."
        };
    }

    // Varsayılan / Diğer şehirler
    return {
        score: 55,
        riskLevel: "Orta",
        groundType: "İnceleme Gerektirir",
        faultLineDistance: "Bilinmiyor",
        description: "Orta düzey sismik aktivite bölgesidir. Binanın inşa yılı ve zemin etüdü raporunu mutlaka talep ediniz."
    };
};

export default function RiskAnalysisCard({ city, buildingAgeDisplay = "Sıfır Bina (2018+ Yönetmeliği)" }: RiskAnalysisCardProps) {
    const data = getRiskDataForCity(city);

    let headerColor = "bg-yellow-500/10 text-yellow-700 border-yellow-500/20";
    let alertIcon = <AlertTriangle size={24} className="text-yellow-600" />;

    if (data.score >= 70) {
        headerColor = "bg-red-500/10 text-red-700 border-red-500/20";
        alertIcon = <ShieldAlert size={24} className="text-red-600" />;
    } else if (data.score <= 30) {
        headerColor = "bg-green-500/10 text-green-700 border-green-500/20";
        alertIcon = <ShieldAlert size={24} className="text-green-600" />; // could change icon for safe
    }

    return (
        <div className="glass-card rounded-2xl p-6 shadow-soft">
            <div className="flex items-center gap-3 border-b border-dark/5 pb-4">
                {alertIcon}
                <h3 className="font-[var(--font-playfair)] text-2xl font-semibold text-dark">Deprem ve Zemin Risk Analizi</h3>
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
                <div className="flex flex-col gap-4">
                    <div className={`rounded-xl border p-4 ${headerColor}`}>
                        <span className="text-sm font-semibold uppercase tracking-wider opacity-80">Bölgesel Sismik Risk</span>
                        <div className="mt-1 flex items-end gap-2">
                            <span className="text-3xl font-bold">{data.riskLevel}</span>
                            <span className="mb-1 text-sm opacity-70">({data.score}/100)</span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed opacity-90">{data.description}</p>
                    </div>

                    <div className="rounded-xl border border-clay/10 bg-clay/5 p-4">
                        <div className="flex items-center gap-2 text-clay">
                            <Building2 size={18} />
                            <span className="font-semibold">Bina Durumu</span>
                        </div>
                        <p className="mt-1 text-dark/80">{buildingAgeDisplay}</p>
                        <p className="mt-2 text-xs italic text-dark/60">
                            *Yeni deprem yönetmeliğine tabi olması, binanın sismik riskini önemli ölçüde azaltır.
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-3 justify-center">
                    <div className="flex items-center gap-3 rounded-xl border border-dark/10 p-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-dark/5 text-dark/70">
                            <MapPin size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase text-dark/50">Zemin Sınıfı</p>
                            <p className="font-medium text-dark">{data.groundType}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 rounded-xl border border-dark/10 p-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-dark/5 text-dark/70">
                            <AlertTriangle size={20} />
                        </div>
                        <div>
                            <p className="text-xs font-medium uppercase text-dark/50">Önemli Faylara Ortalama Uzaklık</p>
                            <p className="font-medium text-dark">{data.faultLineDistance}</p>
                        </div>
                    </div>

                    <div className="mt-2 rounded-lg bg-dark p-4 text-white">
                        <h4 className="text-sm font-semibold">Uzman Tavsiyesi</h4>
                        <p className="mt-1 text-xs leading-relaxed text-white/80">
                            Gayrimenkul alımından önce ilgili belediyeden mikrobölgeleme ve zemin etüt raporlarını talep etmeyi unutmayınız.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
