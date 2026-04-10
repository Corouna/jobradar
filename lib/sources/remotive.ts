import type { RawJob } from "../types";
import { isRelevantRole, cutoffTimestamp } from "./utils";

interface RemotiveJob {
  id?: number;
  title?: string;
  company_name?: string;
  candidate_required_location?: string;
  url?: string;
  publication_date?: string;
  description?: string;
}

interface RemotiveResponse {
  jobs?: RemotiveJob[];
}

const CATEGORIES = ["software-dev", "engineering", "product"];

export async function fetchRemotiveJobs(): Promise<RawJob[]> {
  const cutoff = cutoffTimestamp();
  const results: RawJob[] = [];
  const seenIds = new Set<number>();

  for (const category of CATEGORIES) {
    try {
      const res = await fetch(
        `https://remotive.com/api/remote-jobs?category=${category}&limit=50`,
        { next: { revalidate: 3600 } }
      );
      if (!res.ok) {
        console.warn(`Remotive returned ${res.status} for category "${category}"`);
        continue;
      }

      const data = (await res.json()) as RemotiveResponse;
      const jobs = data.jobs ?? [];

      for (const job of jobs) {
        if (!job.id || seenIds.has(job.id)) continue;
        if (!job.publication_date || new Date(job.publication_date).getTime() < cutoff) continue;
        if (!job.title || !isRelevantRole(job.title)) continue;

        seenIds.add(job.id);
        results.push({
          title: job.title,
          company: job.company_name ?? "Unknown Company",
          location: job.candidate_required_location || "Remote",
          url: job.url ?? "",
          source: "Remotive",
          description_summary: (job.description ?? "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 500),
          date_posted: job.publication_date,
        });
      }
    } catch (err) {
      console.warn(`Remotive fetch failed for category "${category}":`, err);
    }
  }

  return results;
}
