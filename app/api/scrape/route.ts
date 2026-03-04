import { NextRequest, NextResponse } from "next/server";
import { runCampaignScrape } from "@/lib/scraping/campaignScraper";

export const dynamic = "force-dynamic";

function isAuthorized(request: NextRequest): boolean {
  const secret = process.env.SCRAPE_SECRET;
  if (!secret) return false;

  const headerSecret =
    request.headers.get("x-scrape-secret") ??
    request.headers.get("scrape-secret") ??
    "";
  const authHeader = request.headers.get("authorization") ?? "";
  const bearerSecret = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : "";

  return headerSecret === secret || bearerSecret === secret;
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runCampaignScrape();
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Scrape failed";
    return NextResponse.json(
      { inserted: 0, skipped: 0, errors: [message] },
      { status: 500 }
    );
  }
}
