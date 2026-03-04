import { createClient, SupabaseClient } from "@supabase/supabase-js";
import * as cheerio from "cheerio";
import puppeteer from "puppeteer";

const SCRAPE_TIMEOUT_MS = 30_000;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36";

type CampaignType = "developer" | "bank";
type LoadedHtml = ReturnType<typeof cheerio.load>;

export interface CampaignRecord {
  title: string;
  company: string;
  city: string;
  price: number;
  room_type: string;
  campaign_type: CampaignType;
  interest_rate: number;
  max_installment_months: number;
  down_payment_percent: number;
  delivery_date: string;
  area_sqm: number;
  description: string | null;
}

interface ScrapeSource {
  name: string;
  url: string;
  company: string;
  campaignType: CampaignType;
  cityHint?: string;
}

const SOURCES: ScrapeSource[] = [
  {
    name: "Emlak Konut",
    url: "https://www.emlakkonut.com.tr/projeler",
    company: "Emlak Konut",
    campaignType: "developer"
  },
  {
    name: "Torunlar GYO",
    url: "https://www.torunlar.com.tr/projeler",
    company: "Torunlar GYO",
    campaignType: "developer"
  },
  {
    name: "Sinpas",
    url: "https://www.sinpas.com.tr/projeler",
    company: "Sinpas",
    campaignType: "developer"
  },
  {
    name: "Ziraat Bankasi",
    url: "https://www.ziraatbank.com.tr/konut-kredisi",
    company: "Ziraat Bankasi",
    campaignType: "bank"
  },
  {
    name: "Garanti BBVA",
    url: "https://www.garantibbva.com.tr/konut-kredisi",
    company: "Garanti BBVA",
    campaignType: "bank"
  },
  {
    name: "Isbank",
    url: "https://www.isbank.com.tr/konut-kredisi",
    company: "Is Bankasi",
    campaignType: "bank"
  },
  {
    name: "Hepsiemlak Yeni Projeler",
    url: "https://www.hepsiemlak.com/yeni-projeler",
    company: "Hepsiemlak",
    campaignType: "developer"
  }
];

export interface ScrapeSummary {
  inserted: number;
  skipped: number;
  errors: string[];
}

function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").replace(/\u00a0/g, " ").trim();
}

function parseNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const digits = raw.replace(/[^\d,.-]/g, "").trim();
  if (!digits) return null;

  const normalized = digits.includes(",")
    ? digits.replace(/\./g, "").replace(",", ".")
    : digits.replace(/,/g, "");
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

function extractPrice(text: string): number {
  const match = text.match(
    /((?:\d{1,3}(?:[.\s]\d{3})+|\d+)(?:,\d+)?)\s*(?:\u20ba|TL|TRY)/i
  );
  return parseNumber(match?.[1]) ?? 0;
}

function extractInterestRate(text: string): number {
  const percentNearKeyword = text.match(
    /%?\s*(\d{1,2}[,.]\d{1,2})\s*(?:faiz|oran|interest)/i
  );
  if (percentNearKeyword) return parseNumber(percentNearKeyword[1]) ?? 0;

  const keywordNearPercent = text.match(
    /(?:faiz|oran|interest)[^\d%]{0,20}%?\s*(\d{1,2}[,.]\d{1,2})/i
  );
  if (keywordNearPercent) return parseNumber(keywordNearPercent[1]) ?? 0;

  return 0;
}

function extractInstallmentMonths(text: string): number {
  const match = text.match(/(\d{1,3})\s*ay/i);
  const value = parseNumber(match?.[1]);
  return value ? Math.round(value) : 120;
}

function extractDownPayment(text: string): number {
  const match = text.match(
    /(?:%|yuzde)\s*(\d{1,2})(?:[^\n]{0,30})?(?:pesinat|down payment)/i
  );
  const value = parseNumber(match?.[1]);
  return value ?? 20;
}

function extractRoomType(text: string): string {
  const match = text.match(/(\d\+1|1\+0|studyo|studio)/i);
  return match ? normalizeText(match[1]) : "Belirtilmedi";
}

function extractArea(text: string): number {
  const match = text.match(/(\d{2,4})\s*(?:m2|m\^2|metrekare)/i);
  const value = parseNumber(match?.[1]);
  return value ? Math.round(value) : 0;
}

function extractDeliveryDate(text: string): string {
  const match = text.match(
    /(hazir teslim|hemen teslim|q[1-4]\s*20\d{2}|20\d{2})/i
  );
  return match ? normalizeText(match[1]) : "Belirtilmedi";
}

function extractCity(text: string, fallback = "Belirtilmedi"): string {
  const cities = [
    "Istanbul",
    "Ankara",
    "Izmir",
    "Bursa",
    "Antalya",
    "Kocaeli",
    "Yalova",
    "Konya",
    "Kayseri",
    "Adana",
    "Gaziantep",
    "Mersin",
    "Samsun",
    "Eskisehir"
  ];
  const lower = text.toLowerCase();
  const found = cities.find((city) => lower.includes(city.toLowerCase()));
  return found ?? fallback;
}

function pickTitle($element: any): string {
  const selectors = [
    "h1",
    "h2",
    "h3",
    "h4",
    ".title",
    ".project-title",
    ".card-title",
    "a[title]"
  ];
  for (const selector of selectors) {
    const candidate =
      selector === "a[title]"
        ? $element.find(selector).first().attr("title")
        : $element.find(selector).first().text();
    const clean = normalizeText(String(candidate ?? ""));
    if (clean.length >= 3) return clean;
  }

  const ownText = normalizeText($element.text());
  return ownText.split(" ").slice(0, 10).join(" ");
}

function pickDescription($element: any): string | null {
  const desc = normalizeText(
    $element.find("p, .description, .project-summary, .card-text").first().text()
  );
  if (desc.length > 10) return desc.slice(0, 500);
  return null;
}

function extractCampaignCards($: LoadedHtml, source: ScrapeSource): CampaignRecord[] {
  const cardSelectors = [
    ".project-item",
    ".project-card",
    ".project",
    ".swiper-slide",
    ".card",
    ".listing-item",
    ".he-list-item",
    "article",
    "li"
  ];

  let cards: any = null;
  for (const selector of cardSelectors) {
    const found = $(selector);
    if (found.length >= 3) {
      cards = found;
      break;
    }
  }

  if (!cards || cards.length === 0) return [];

  const records: CampaignRecord[] = [];
  cards.each((index: number, element: unknown) => {
    if (records.length >= 30) return;
    if (index > 80) return;

    const $element = $(element as any);
    const text = normalizeText($element.text());
    if (text.length < 20) return;

    const title = pickTitle($element);
    if (!title || title.length < 3) return;

    const record: CampaignRecord = {
      title,
      company: source.company,
      city: extractCity(text, source.cityHint ?? "Belirtilmedi"),
      price: extractPrice(text),
      room_type: extractRoomType(text),
      campaign_type: source.campaignType,
      interest_rate: extractInterestRate(text),
      max_installment_months: extractInstallmentMonths(text),
      down_payment_percent: extractDownPayment(text),
      delivery_date: extractDeliveryDate(text),
      area_sqm: extractArea(text),
      description: pickDescription($element)
    };
    records.push(record);
  });

  return records;
}

function fallbackCampaignFromPage($: LoadedHtml, source: ScrapeSource): CampaignRecord | null {
  const bodyText = normalizeText($("body").text());
  const pageTitle = normalizeText($("title").text() || `${source.company} Konut Kampanyasi`);
  if (bodyText.length < 30) return null;

  return {
    title: pageTitle.slice(0, 120),
    company: source.company,
    city: extractCity(bodyText, "Belirtilmedi"),
    price: extractPrice(bodyText),
    room_type: extractRoomType(bodyText),
    campaign_type: source.campaignType,
    interest_rate: extractInterestRate(bodyText),
    max_installment_months: extractInstallmentMonths(bodyText),
    down_payment_percent: extractDownPayment(bodyText),
    delivery_date: extractDeliveryDate(bodyText),
    area_sqm: extractArea(bodyText),
    description: bodyText.slice(0, 500) || null
  };
}

async function fetchHtml(url: string): Promise<string> {
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });

  try {
    const page = await browser.newPage();
    await page.setUserAgent(USER_AGENT);
    await page.setExtraHTTPHeaders({
      "accept-language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7"
    });
    await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: SCRAPE_TIMEOUT_MS
    });
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return await page.content();
  } finally {
    await browser.close();
  }
}

async function scrapeSource(source: ScrapeSource): Promise<CampaignRecord[]> {
  const html = await fetchHtml(source.url);
  const $ = cheerio.load(html);

  const records = extractCampaignCards($, source)
    .map((record) => ({ ...record, title: normalizeText(record.title) }))
    .filter((record) => record.title.length >= 3);
  if (records.length > 0) return records;

  const fallback = fallbackCampaignFromPage($, source);
  return fallback ? [fallback] : [];
}

function toDedupeKey(title: string, company: string): string {
  return `${title.toLowerCase().trim()}::${company.toLowerCase().trim()}`;
}

function getSupabaseAdminClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase credentials. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY)."
    );
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}

export async function runCampaignScrape(
  supabase: SupabaseClient = getSupabaseAdminClient()
): Promise<ScrapeSummary> {
  const summary: ScrapeSummary = {
    inserted: 0,
    skipped: 0,
    errors: []
  };

  const { data: existingRows, error: existingError } = await supabase
    .from("campaigns")
    .select("title, company");
  if (existingError) {
    throw new Error(`Could not fetch existing campaigns: ${existingError.message}`);
  }

  const existing = new Set(
    (existingRows ?? []).map((row) => toDedupeKey(String(row.title), String(row.company)))
  );
  const prepared = new Set<string>();
  const inserts: CampaignRecord[] = [];

  for (const source of SOURCES) {
    try {
      const campaigns = await scrapeSource(source);
      if (campaigns.length === 0) {
        summary.errors.push(`${source.name}: no campaign entries extracted`);
        continue;
      }

      for (const campaign of campaigns) {
        const dedupeKey = toDedupeKey(campaign.title, campaign.company);
        if (existing.has(dedupeKey) || prepared.has(dedupeKey)) {
          summary.skipped += 1;
          continue;
        }

        prepared.add(dedupeKey);
        inserts.push(campaign);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown scraping error";
      summary.errors.push(`${source.name}: ${message}`);
    }
  }

  if (inserts.length > 0) {
    const { error: insertError } = await supabase.from("campaigns").insert(inserts);
    if (insertError) {
      throw new Error(`Insert failed: ${insertError.message}`);
    }
    summary.inserted = inserts.length;
  }

  return summary;
}
