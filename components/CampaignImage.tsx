"use client";

import { getCityPlaceholder } from "@/lib/cityPlaceholder";

interface CampaignImageProps {
  imageUrl: string | null;
  city: string;
  title: string;
  className?: string;
}

export default function CampaignImage({ imageUrl, city, title, className = "" }: CampaignImageProps) {
  const placeholder = getCityPlaceholder(city);

  if (imageUrl) {
    return <img src={imageUrl} alt={title} className={`object-cover ${className}`} />;
  }

  return (
    <div className={`flex items-center justify-center text-5xl ${className}`} style={{ background: placeholder.gradient }}>
      {placeholder.emoji}
    </div>
  );
}
