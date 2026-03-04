import ContractScanner from "@/components/ContractScanner";
import { Scale } from "lucide-react";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Tapu ve Sözleşme Analizi | EmlakAI",
    description: "Yapay zeka ile sözleşme, tapu ve ön satış vaatlerinizdeki 'gizli' hukuki riskleri anında bulun."
};

export default function ContractAnalyzerPage() {
    return (
        <main className="mx-auto max-w-6xl px-4 pb-10 pt-16 md:px-6">
            <div className="mb-10 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-clay/10 text-clay">
                    <Scale size={32} />
                </div>
                <h1 className="font-[var(--font-playfair)] text-4xl font-semibold text-dark md:text-5xl">
                    Tapu & Sözleşme <span className="text-clay italic">Tarayıcısı</span>
                </h1>
                <p className="mx-auto mt-4 max-w-2xl text-lg text-dark/70">
                    Müteahhit veya satıcıyla imzalayacağınız belgelerdeki olası riskleri, cezai şartları ve tek taraflı
                    fesih tuzaklarını gelişmiş yapay zeka ile 15 saniyede analiz edin.
                </p>
            </div>

            <ContractScanner />
        </main>
    );
}
