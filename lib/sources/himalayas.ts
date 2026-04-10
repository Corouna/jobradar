import type { RawJob } from "../types";
import { isRelevantRole, cutoffTimestamp } from "./utils";

const SEARCH_QUERIES = [
  "senior frontend engineer",
  "technical lead",
  "staff engineer",
  "engineering manager",
  "frontend architect",
  "principal engineer",
  "engineering lead",
];

interface HimalayasJob {
  title?: string;
  publishedAt?: string;
  applicationLink?: string;
  url?: string;
  description?: string;
  location?: string;
  company?: {
    name?: string;
  };
}

interface HimalayasResponse {
  jobs?: HimalayasJob[];
}

export async function fetchHimalayasJobs(): Promise<RawJob[]> {
  const cutoff = cutoffTimestamp();
  const results: RawJob[] = [];
  const seenUrls = new Set<string>();

  for (const query of SEARCH_QUERIES) {
    try {
      const res = await fetch(
        `https://himalayas.app/api/jobs?q=${encodeURIComponent(query)}&limit=20`,
        { next: { revalidate: 3600 } }
      );
      if (!res.ok) {
        console.warn(`Himalayas returned ${res.status} for query "${query}"`);
        continue;
      }

      const data = (await res.json()) as HimalayasResponse;
      const jobs = data.jobs ?? [];

      for (const job of jobs) {
        if (!job.publishedAt || new Date(job.publishedAt).getTime() < cutoff) continue;
        if (!job.title || !isRelevantRole(job.title)) continue;

        const url = job.applicationLink ?? job.url ?? "";
        if (!url || seenUrls.has(url)) continue;
        seenUrls.add(url);

        results.push({
          title: job.title,
          company: job.company?.name ?? "Unknown Company",
          location: job.location ?? "Remote",
          url,
          source: "Himalayas",
          description_summary: (job.description ?? "").replace(/<[^>]+>/g, " ").trim().slice(0, 500),
          date_posted: job.publishedAt,
        });
      }
    } catch (err) {
      console.warn(`Himalayas fetch failed for query "${query}":`, err);
      continue;
    }
  }

  return results;
}
