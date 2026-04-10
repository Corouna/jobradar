import type { RawJob } from "../types";

const RELEVANT_TITLE_KEYWORDS = [
  "senior fullstack developer",
  "senior fullstack engineer",
  "senior frontend developer",
  "senior frontend engineer",
  "senior web developer",
  "senior software engineer",
  "fullstack developer",
  "fullstack engineer",
  "frontend developer",
  "frontend engineer",
  "software engineer",
];

const EXCLUDE_KEYWORDS = [
  "junior",
  "intern",
  "graduate",
  "entry level",
  "entry-level",
  "associate software",
  "qa engineer",
  "sdet",
  "test engineer",
  "data engineer",
  "data scientist",
  "ml engineer",
  "machine learning",
  "devops",
  "sre",
  "site reliability",
  "android engineer",
  "ios engineer",
  "blockchain",
  "solidity",
  "web3",
];

export function isRelevantRole(title: string): boolean {
  const lower = title.toLowerCase();
  const hasRelevant = RELEVANT_TITLE_KEYWORDS.some((k) => lower.includes(k));
  const hasExcluded = EXCLUDE_KEYWORDS.some((k) => lower.includes(k));
  return hasRelevant && !hasExcluded;
}

export function deduplicateByUrl(jobs: RawJob[]): RawJob[] {
  const seen = new Set<string>();
  return jobs.filter((job) => {
    // Normalise URL: strip query params and trailing slashes for comparison
    const key = job.url.split("?")[0].replace(/\/+$/, "").toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function cutoffTimestamp(): number {
  return Date.now() - 48 * 60 * 60 * 1000;
}
