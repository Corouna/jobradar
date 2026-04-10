import type { RawJob } from "../types";
import { isRelevantRole, cutoffTimestamp } from "./utils";

interface ArbeitnowJob {
  slug?: string;
  title?: string;
  company_name?: string;
  location?: string;
  url?: string;
  created_at?: number; // unix timestamp
  description?: string;
  remote?: boolean;
}

interface ArbeitnowResponse {
  data?: ArbeitnowJob[];
}

export async function fetchArbeitnowJobs(): Promise<RawJob[]> {
  const cutoff = cutoffTimestamp();

  try {
    const res = await fetch("https://www.arbeitnow.com/api/job-board-api", {
      next: { revalidate: 3600 },
    });
    if (!res.ok) {
      console.warn(`Arbeitnow returned ${res.status}`);
      return [];
    }

    const data = (await res.json()) as ArbeitnowResponse;
    const jobs = data.data ?? [];

    return jobs
      .filter((job) => {
        if (!job.created_at) return false;
        return job.created_at * 1000 >= cutoff;
      })
      .filter((job) => job.title && isRelevantRole(job.title))
      .filter((job) => job.remote === true)
      .map((job) => ({
        title: job.title ?? "Unknown Title",
        company: job.company_name ?? "Unknown Company",
        location: job.location || "Remote",
        url: job.url ?? `https://www.arbeitnow.com/jobs/${job.slug}`,
        source: "Arbeitnow",
        description_summary: (job.description ?? "")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 500),
        date_posted: job.created_at
          ? new Date(job.created_at * 1000).toISOString()
          : undefined,
      }));
  } catch (err) {
    console.warn("Arbeitnow fetch failed:", err);
    return [];
  }
}
