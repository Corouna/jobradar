import type { RawJob, RateLimit } from "./types";
import type { SourceResult } from "./sources/jsearch";
import { fetchRemoteOkJobs } from "./sources/remoteok";
import { fetchRemotiveJobs } from "./sources/remotive";
import { fetchArbeitnowJobs } from "./sources/arbeitnow";
import { fetchJobicyJobs } from "./sources/jobicy";
import { fetchJSearchJobs } from "./sources/jsearch";
import { fetchJobsApiLinkedIn } from "./sources/jobsapi";
import { deduplicateByUrl } from "./sources/utils";

type FreeSource = { name: string; fn: () => Promise<RawJob[]>; rated: false };
type RatedSource = { name: string; fn: () => Promise<SourceResult>; rated: true };
type Source = FreeSource | RatedSource;

const SOURCES: Source[] = [
  { name: "RemoteOK", fn: fetchRemoteOkJobs, rated: false },
  { name: "Remotive", fn: fetchRemotiveJobs, rated: false },
  { name: "Arbeitnow", fn: fetchArbeitnowJobs, rated: false },
  { name: "Jobicy", fn: fetchJobicyJobs, rated: false },
  { name: "JSearch", fn: fetchJSearchJobs, rated: true },
  { name: "LinkedIn", fn: fetchJobsApiLinkedIn, rated: true },
];

export interface ScanOutput {
  jobs: RawJob[];
  rateLimits: RateLimit[];
}

export async function runScan(): Promise<ScanOutput> {
  console.log("Starting scan — free APIs only, zero Claude credits...");

  const results = await Promise.allSettled(SOURCES.map((s) => s.fn()));
  const jobs: RawJob[] = [];
  const rateLimits: RateLimit[] = [];
  const counts: string[] = [];

  for (let i = 0; i < results.length; i++) {
    const source = SOURCES[i];
    const result = results[i];

    if (result.status === "rejected") {
      console.warn(`${source.name} failed:`, result.reason);
      counts.push(`${source.name}: 0`);
      continue;
    }

    if (source.rated) {
      const { jobs: sourceJobs, rateLimit } = result.value as SourceResult;
      jobs.push(...sourceJobs);
      if (rateLimit) rateLimits.push(rateLimit);
      counts.push(`${source.name}: ${sourceJobs.length}`);
    } else {
      const sourceJobs = result.value as RawJob[];
      jobs.push(...sourceJobs);
      counts.push(`${source.name}: ${sourceJobs.length}`);
    }
  }

  const deduped = deduplicateByUrl(jobs);
  console.log(`Total unique jobs: ${deduped.length} (${counts.join(", ")})`);

  return { jobs: deduped, rateLimits };
}
