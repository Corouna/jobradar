import type { RawJob } from "../types";
import { isRelevantRole, cutoffTimestamp } from "./utils";

interface RemoteOkJob {
  slug?: string;
  position?: string;
  company?: string;
  url?: string;
  date?: string;
  description?: string;
}

export async function fetchRemoteOkJobs(): Promise<RawJob[]> {
  let data: RemoteOkJob[];

  try {
    const res = await fetch("https://remoteok.com/api", {
      headers: { "User-Agent": "JobRadar/1.0" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) {
      console.warn(`RemoteOK returned ${res.status}`);
      return [];
    }
    data = (await res.json()) as RemoteOkJob[];
  } catch (err) {
    console.warn("RemoteOK fetch failed:", err);
    return [];
  }

  const cutoff = cutoffTimestamp();

  return data
    .filter((job) => Boolean(job.slug)) // first entry is metadata, not a job
    .filter((job) => {
      if (!job.date) return false;
      return new Date(job.date).getTime() >= cutoff;
    })
    .filter((job) => job.position && isRelevantRole(job.position))
    .map((job) => ({
      title: job.position ?? "Unknown Title",
      company: job.company ?? "Unknown Company",
      location: "Remote",
      url: job.url ?? `https://remoteok.com/jobs/${job.slug}`,
      source: "Remote OK",
      description_summary: (job.description ?? "").replace(/<[^>]+>/g, " ").trim().slice(0, 500),
      date_posted: job.date,
    }));
}
