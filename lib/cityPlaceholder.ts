export function getCityPlaceholder(city: string): { gradient: string; emoji: string } {
  const map: Record<string, { gradient: string; emoji: string }> = {
    "İstanbul": { gradient: "linear-gradient(135deg, #E8D5C0 0%, #C4A882 100%)", emoji: "🏙️" },
    "Ankara": { gradient: "linear-gradient(135deg, #C8D8C0 0%, #88A878 100%)", emoji: "🏛️" },
    "İzmir": { gradient: "linear-gradient(135deg, #C0C8D8 0%, #7888A8 100%)", emoji: "🌊" },
    "Bursa": { gradient: "linear-gradient(135deg, #D0C8E0 0%, #9088B8 100%)", emoji: "🏔️" },
    "Antalya": { gradient: "linear-gradient(135deg, #E0D0C0 0%, #B89878 100%)", emoji: "🌴" }
  };

  return map[city] ?? { gradient: "linear-gradient(135deg, #E0E0E0 0%, #C0C0C0 100%)", emoji: "🏠" };
}
