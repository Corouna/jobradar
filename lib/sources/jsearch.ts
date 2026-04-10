import type { RawJob, RateLimit } from "../types";
import { isRelevantRole, cutoffTimestamp } from "./utils";

const RAPIDAPI_KEY = process.env.RAPID_API_KEY!;
const RAPIDAPI_HOST = "jsearch.p.rapidapi.com";

// 3 broad queries × 2 scans/day × 30 days = 180 requests/month (under 200 free tier limit)
const SEARCH_QUERIES = [
  "Senior Frontend Engineer OR Senior Fullstack Engineer OR Senior Web Developer remote",
  "Senior Software Engineer OR Senior Frontend Developer OR Senior Fullstack Developer remote",
  "Frontend Engineer OR Fullstack Engineer OR Software Engineer remote Malaysia",
];

interface JSearchJob {
  job_id?: string;
  job_title?: string;
  employer_name?: string;
  job_city?: string;
  job_country?: string;
  job_is_remote?: boolean;
  job_apply_link?: string;
  job_posted_at_datetime_utc?: string;
  job_description?: string;
  job_publisher?: string;
}

interface JSearchResponse {
  data?: JSearchJob[];
}

export interface SourceResult {
  jobs: RawJob[];
  rateLimit: RateLimit | null;
}

function isStale(dateUtc: string | undefined, cutoff: number): boolean {
  if (!dateUtc) return false;
  return new Date(dateUtc).getTime() < cutoff;
}

function toLocation(job: JSearchJob): string {
  if (job.job_is_remote) return "Remote";
  return [job.job_city, job.job_country].filter(Boolean).join(", ") || "Unknown";
}

function toRawJob(job: JSearchJob): RawJob {
  return {
    title: job.job_title ?? "Unknown Title",
    company: job.employer_name ?? "Unknown Company",
    location: toLocation(job),
    url: job.job_apply_link ?? "",
    source: job.job_publisher ?? "JSearch (LinkedIn/Indeed)",
    description_summary: (job.job_description ?? "")
      .replaceAll(/\s+/g, " ")
      .trim()
      .slice(0, 500),
    date_posted: job.job_posted_at_datetime_utc,
  };
}

function processJobs(jobs: JSearchJob[], seenIds: Set<string>, cutoff: number): RawJob[] {
  const results: RawJob[] = [];
  for (const job of jobs) {
    if (!job.job_id || seenIds.has(job.job_id)) continue;
    if (!job.job_title || !isRelevantRole(job.job_title)) continue;
    if (isStale(job.job_posted_at_datetime_utc, cutoff)) continue;
    seenIds.add(job.job_id);
    results.push(toRawJob(job));
  }
  return results;
}

function parseRateLimit(headers: Headers, source: string): RateLimit | null {
  const limit = headers.get("x-ratelimit-requests-limit");
  const remaining = headers.get("x-ratelimit-requests-remaining");
  const resetAt = headers.get("x-ratelimit-requests-reset");
  if (!limit || !remaining) return null;
  return {
    source,
    limit: Number.parseInt(limit, 10),
    remaining: Number.parseInt(remaining, 10),
    resetAt: resetAt ?? null,
  };
}

async function searchQuery(query: string): Promise<{ jobs: JSearchJob[]; headers: Headers }> {
  const url = new URL("https://jsearch.p.rapidapi.com/search");
  url.searchParams.set("query", query);
  url.searchParams.set("page", "1");
  url.searchParams.set("num_pages", "1");
  url.searchParams.set("date_posted", "today");

  const res = await fetch(url.toString(), {
    headers: {
      "x-rapidapi-key": RAPIDAPI_KEY,
      "x-rapidapi-host": RAPIDAPI_HOST,
    },
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    console.warn(`JSearch returned ${res.status} for query "${query}"`);
    return { jobs: [], headers: res.headers };
  }

  const data = (await res.json()) as JSearchResponse;
  return { jobs: data.data ?? [], headers: res.headers };
}

export async function fetchJSearchJobs(): Promise<SourceResult> {
  if (!RAPIDAPI_KEY) {
    console.warn("RAPID_API_KEY not set — skipping JSearch source");
    return { jobs: [], rateLimit: null };
  }

  const cutoff = cutoffTimestamp();
  const results: RawJob[] = [];
  const seenIds = new Set<string>();
  let rateLimit: RateLimit | null = null;

  for (const query of SEARCH_QUERIES) {
    try {
      const { jobs, headers } = await searchQuery(query);
      results.push(...processJobs(jobs, seenIds, cutoff));
      // Capture rate limit from the last successful response
      rateLimit = parseRateLimit(headers, "JSearch") ?? rateLimit;
    } catch (err) {
      console.warn(`JSearch fetch failed for query "${query}":`, err);
    }
  }

  return { jobs: results, rateLimit };
}
