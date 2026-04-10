import { NextResponse } from "next/server";
import { runScan } from "@/lib/claude";
import { insertJob, getCompaniesWithPendingApplications } from "@/lib/supabase";
import type { ScanResult } from "@/lib/types";

export const maxDuration = 300;

// No auth — called from dashboard UI (same origin only).
// External automated scans use /api/scan with Bearer token.
export async function POST(): Promise<NextResponse> {
  const result: ScanResult = { scanned: 0, saved: 0, skipped: 0, errors: 0, rateLimits: [] };

  try {
    const pendingCompanies = await getCompaniesWithPendingApplications();
    const pendingSet = new Set(pendingCompanies.map((c) => c.toLowerCase()));

    const { jobs: rawJobs, rateLimits } = await runScan();
    result.scanned = rawJobs.length;
    result.rateLimits = rateLimits;

    for (const rawJob of rawJobs) {
      try {
        if (pendingSet.has(rawJob.company.toLowerCase())) {
          result.skipped++;
          continue;
        }

        await insertJob({
          title: rawJob.title,
          company: rawJob.company,
          location: rawJob.location,
          url: rawJob.url,
          source: rawJob.source,
          description_summary: rawJob.description_summary,
          status: "new",
        });

        result.saved++;
      } catch (err) {
        console.error(`Error saving job "${rawJob.title}" at ${rawJob.company}:`, err);
        result.errors++;
      }
    }

    return NextResponse.json({ success: true, result });
  } catch (err) {
    console.error("Scan failed:", err);
    return NextResponse.json(
      { error: "Scan failed", details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
