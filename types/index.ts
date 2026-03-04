export type CampaignType = "developer" | "bank";

export interface Campaign {
  id: string;
  user_id?: string | null;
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
  image_url: string | null;
  is_active: boolean;
  created_at: string;
}

export interface BusinessProfile {
  id: string;
  user_id: string;
  company_name: string;
  company_type: "developer" | "bank" | "agency";
  phone: string | null;
  city: string | null;
  is_approved: boolean;
  created_at: string;
}

export interface PriceAlert {
  id: string;
  user_id: string | null;
  full_name: string;
  email: string;
  city: string;
  max_budget: number;
  room_type: string;
  campaign_type: string;
  is_active: boolean;
  created_at: string;
}

export interface CampaignMatch {
  id: string;
  match_score: number;
  match_reason: string;
}

export interface CampaignWithMatch extends Campaign {
  match_score?: number;
  match_reason?: string;
}

export interface MatchRequestPayload {
  budget: number;
  city?: string;
  purpose?: "Oturum" | "Yatırım";
  roomType?: string;
  campaignType?: CampaignType | "all";
}

export interface CalculateRequestPayload {
  price: number;
  downPaymentPercent: number;
  interestRate: number;
  months: number;
}

export interface CalculateResponsePayload {
  downPayment: number;
  loanAmount: number;
  monthlyRate: number;
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  estimatedRent: number;
  fiveYearValue: number;
  roiMonths?: number;
  investmentScore?: number;
  aiRecommendation?: string;
}
