import type { RawJob, RateLimit } from "../types";
import type { SourceResult } from "./jsearch";
import { isRelevantRole, cutoffTimestamp } from "./utils";

const RAPIDAPI_KEY = process.env.RAPID_API_KEY!;
const RAPIDAPI_HOST = "jobs-api14.p.rapidapi.com";

interface JobsApiJob {
  id?: string;
  title?: string;
  company?: string;
  location?: string;
  jobProviders?: { jobProvider?: string; url?: string }[];
  datePosted?: string;
  description?: string;
}

interface JobsApiResponse {
  jobs?: JobsApiJob[];
}

const SEARCH_QUERY =
  "Senior Frontend Engineer OR Senior Fullstack Engineer OR Senior Software Engineer OR Frontend Developer OR Fullstack Developer";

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

export async function fetchJobsApiLinkedIn(): Promise<SourceResult> {
  if (!RAPIDAPI_KEY) {
    console.warn("RAPID_API_KEY not set — skipping Jobs API source");
    return { jobs: [], rateLimit: null };
  }

  const cutoff = cutoffTimestamp();

  try {
    const url = new URL("https://jobs-api14.p.rapidapi.com/v2/linkedin/search");
    url.searchParams.set("query", SEARCH_QUERY);
    url.searchParams.set("location", "Worldwide");
    url.searchParams.set("workplaceTypes", "remote");
    url.searchParams.set("datePosted", "week");
    url.searchParams.set("experienceLevels", "associate;midSenior;director");
    url.searchParams.set("employmentTypes", "fulltime");

    const res = await fetch(url.toString(), {
      headers: {
        "Content-Type": "application/json",
        "x-rapidapi-host": RAPIDAPI_HOST,
        "x-rapidapi-key": RAPIDAPI_KEY,
      },
      next: { revalidate: 3600 },
    });

    const rateLimit = parseRateLimit(res.headers, "LinkedIn (Jobs API)");

    if (!res.ok) {
      console.warn(`Jobs API LinkedIn returned ${res.status}`);
      return { jobs: [], rateLimit };
    }

    const data = (await res.json()) as JobsApiResponse;
    const jobs = data.jobs ?? [];
    const seenIds = new Set<string>();

    const filtered = jobs
      .filter((job) => {
        if (!job.id || seenIds.has(job.id)) return false;
        if (!job.title || !isRelevantRole(job.title)) return false;
        if (job.datePosted && new Date(job.datePosted).getTime() < cutoff) return false;
        seenIds.add(job.id);
        return true;
      })
      .map((job): RawJob => ({
        title: job.title ?? "Unknown Title",
        company: job.company ?? "Unknown Company",
        location: job.location ?? "Remote",
        url: job.jobProviders?.[0]?.url ?? "",
        source: "LinkedIn",
        description_summary: (job.description ?? "")
          .replaceAll(/\s+/g, " ")
          .trim()
          .slice(0, 500),
        date_posted: job.datePosted,
      }));

    return { jobs: filtered, rateLimit };
  } catch (err) {
    console.warn("Jobs API LinkedIn fetch failed:", err);
    return { jobs: [], rateLimit: null };
  }
}
