export type JobStatus =
  | "new"
  | "apply"
  | "applied"
  | "interview"
  | "offer"
  | "rejected";

export type ResumeKey = "v1_global" | "v2_global" | "v3_global";

export type Recommendation = "apply" | "skip";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string | null;
  url: string | null;
  description_summary: string | null;
  source: string | null;
  date_found: string;
  score: number | null;
  recommended_resume: ResumeKey | null;
  match_reason: string | null;
  recommendation: Recommendation | null;
  status: JobStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface RawJobResult {
  title: string;
  company: string;
  location: string;
  url: string;
  source: string;
  description_summary: string;
}

// Internal scanning type — superset of RawJobResult with optional metadata
export interface RawJob extends RawJobResult {
  date_posted?: string;
}

export interface ScoreResult {
  score: number;
  recommended_resume: ResumeKey;
  recommendation: Recommendation;
  match_reason: string;
}

export interface JobInsert {
  title: string;
  company: string;
  location: string;
  url: string;
  source: string;
  description_summary: string;
  status: JobStatus;
  score?: number;
  recommended_resume?: ResumeKey;
  recommendation?: Recommendation;
  match_reason?: string;
}

export interface RateLimit {
  source: string;
  limit: number;
  remaining: number;
  resetAt: string | null;
}

export interface ScanResult {
  scanned: number;
  saved: number;
  skipped: number;
  errors: number;
  rateLimits: RateLimit[];
}
