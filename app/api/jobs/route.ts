import { NextResponse } from "next/server";
import { getAllJobs } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  try {
    const jobs = await getAllJobs();
return NextResponse.json(jobs);
  } catch (err) {
    console.error("Failed to fetch jobs:", err);
    return NextResponse.json(
      { error: "Failed to fetch jobs", details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
