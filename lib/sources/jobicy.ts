import type { RawJob } from "../types";
import { isRelevantRole, cutoffTimestamp } from "./utils";

interface JobicyJob {
  id?: number;
  jobTitle?: string;
  companyName?: string;
  jobGeo?: string;
  url?: string;
  pubDate?: string;
  jobExcerpt?: string;
}

interface JobicyResponse {
  jobs?: JobicyJob[];
}

export async function fetchJobicyJobs(): Promise<RawJob[]> {
  const cutoff = cutoffTimestamp();

  try {
    const res = await fetch(
      "https://jobicy.com/api/v2/remote-jobs?count=50&tag=engineer,frontend,fullstack,senior",
      { next: { revalidate: 3600 } }
    );
    if (!res.ok) {
      console.warn(`Jobicy returned ${res.status}`);
      return [];
    }

    const data = (await res.json()) as JobicyResponse;
    const jobs = data.jobs ?? [];
    const seenIds = new Set<number>();

    return jobs
      .filter((job) => {
        if (!job.id || seenIds.has(job.id)) return false;
        if (!job.pubDate || new Date(job.pubDate).getTime() < cutoff) return false;
        if (!job.jobTitle || !isRelevantRole(job.jobTitle)) return false;
        seenIds.add(job.id);
        return true;
      })
      .map((job) => ({
        title: job.jobTitle ?? "Unknown Title",
        company: job.companyName ?? "Unknown Company",
        location: job.jobGeo || "Remote",
        url: job.url ?? "",
        source: "Jobicy",
        description_summary: (job.jobExcerpt ?? "").trim().slice(0, 500),
        date_posted: job.pubDate,
      }));
  } catch (err) {
    console.warn("Jobicy fetch failed:", err);
    return [];
  }
}
