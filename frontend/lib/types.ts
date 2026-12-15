export const INDUSTRIES = [
  "AgriTech",
  "AI / ML",
  "BioTech",
  "ClimateTech",
  "E-Commerce",
  "EdTech",
  "FinTech",
  "HealthTech",
  "HRTech",
  "InsurTech",
  "LegalTech",
  "Logistics",
  "MarTech",
  "PropTech",
  "SaaS",
  "Social Impact",
  "SportsTech",
];

export const INNOVATOR_STAGES = [
  "High School / College Student",
  "First-Time Founder",
  "Hackathon Builder",
  "Solo Technical Founder",
  "Young Innovator",
];

export const EXAMPLE_IDEAS = [
  {
    label: "AI Invoice Copilot",
    title: "AI Invoice Copilot",
    idea: "An AI copilot for freelancers and boutique agencies that automatically extracts line items from contracts, generates milestone invoices, and sends polite payment reminders via WhatsApp and email.",
    industry: "FinTech",
    audience: "Freelancers & small agencies",
    country: "India",
  },
  {
    label: "Cold-Chain Sensor SaaS",
    title: "Cold-Chain Sensor SaaS",
    idea: "Low-cost IoT temperature sensors paired with a predictive SaaS dashboard that alerts rural dairy and produce cooperatives before spoilage occurs during transport.",
    industry: "AgriTech",
    audience: "Agricultural cooperatives & logistics fleets",
    country: "USA",
  },
  {
    label: "Carbon Audit Automation",
    title: "Carbon Audit Automation",
    idea: "Automated Scope 1-3 emissions tracking platform that connects directly to ERP and utility billing APIs so mid-market manufacturers can generate audit-ready ESG reports in hours.",
    industry: "ClimateTech",
    audience: "Mid-market manufacturing CFOs",
    country: "UK",
  },
];

export interface User {
  id: number;
  name: string;
  email: string;
  stage: string;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface ScoreBreakdown {
  problem_clarity: number;
  market_potential: number;
  differentiation: number;
  feasibility: number;
  monetization: number;
}

export interface LeanCanvas {
  problem: string;
  solution: string;
  unique_value_proposition: string;
  unfair_advantage: string;
  customer_segments: string;
  channels: string;
  revenue_streams: string;
  cost_structure: string;
  key_metrics: string;
}

export interface ComparableStartup {
  name: string;
  category: string;
  funding: string;
  status: string;
}

export interface AnalysisDetails {
  score_breakdown?: ScoreBreakdown;
  target_persona?: string;
  suggested_mvp?: string;
  lean_canvas?: LeanCanvas;
  interview_questions?: string[];
  mvp_checklist?: string[];
  comparable_startups?: ComparableStartup[];
}

export interface AnalyzeResult {
  idea: string;
  industry: string;
  target_audience: string;
  country: string;
  score: number;
  verdict: string;
  market_size_estimate: string;
  competition_level: string;
  strengths: string[];
  risks: string[];
  suggestions: string[];
  analysis_mode?: string;
  note?: string;
  details?: AnalysisDetails;
}

export interface AnalysisVersion extends AnalyzeResult {
  id: number;
  version_number: number;
  created_at: string;
}

export interface IdeaSummary {
  id: number;
  title: string;
  idea_text: string;
  industry: string;
  target_audience: string;
  country: string;
  is_public: boolean;
  latest_score: number | null;
  latest_verdict: string | null;
  version_count: number;
  upvotes_count: number;
  created_at: string;
  updated_at: string;
}

export interface IdeaDetail {
  id: number;
  title: string;
  idea_text: string;
  industry: string;
  target_audience: string;
  country: string;
  is_public: boolean;
  upvotes_count: number;
  created_at: string;
  updated_at: string;
  versions: AnalysisVersion[];
}

export interface MentorMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface FeedbackItem {
  id: number;
  author_name: string;
  category: string;
  comment: string;
  created_at: string;
}

export interface PublicIdeaSummary {
  id: number;
  title: string;
  idea_text: string;
  industry: string;
  target_audience: string;
  country: string;
  author_name: string;
  author_stage: string;
  latest_score: number;
  latest_verdict: string;
  upvotes_count: number;
  feedback_count: number;
  viewer_has_upvoted: boolean;
  created_at: string;
}

export interface PublicIdeaDetail extends PublicIdeaSummary {
  latest_analysis: AnalysisVersion;
  feedback: FeedbackItem[];
}
