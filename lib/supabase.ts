import { createClient } from "@supabase/supabase-js";
import type { Job, JobInsert, JobStatus } from "./types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Public client — safe for browser use
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Service role client — server-only, bypasses RLS
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);

// ─── Queries ──────────────────────────────────────────────────────────────────

export async function getAllJobs(): Promise<Job[]> {
  const { data, error } = await supabaseAdmin
    .from("jobs")
    .select("*")
    .order("date_found", { ascending: false })
    .limit(500);

  if (error) throw new Error(`Failed to fetch jobs: ${error.message}`);
  return data as Job[];
}

export async function updateJobStatus(
  id: string,
  status: JobStatus,
  notes?: string
): Promise<Job> {
  const updatePayload: { status: JobStatus; updated_at: string; notes?: string } = {
    status,
    updated_at: new Date().toISOString(),
  };
  if (notes !== undefined) updatePayload.notes = notes;

  const { data, error } = await supabaseAdmin
    .from("jobs")
    .update(updatePayload)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(`Failed to update job: ${error.message}`);
  return data as Job;
}

export async function insertJob(job: JobInsert): Promise<Job> {
  const { data, error } = await supabaseAdmin
    .from("jobs")
    .insert(job)
    .select()
    .single();

  if (error) throw new Error(`Failed to insert job: ${error.message}`);
  return data as Job;
}

export async function getCompaniesWithPendingApplications(): Promise<string[]> {
  const { data, error } = await supabaseAdmin
    .from("jobs")
    .select("company")
    .in("status", ["applied", "interview"]);

  if (error) throw new Error(`Failed to fetch pending companies: ${error.message}`);
  return [...new Set((data ?? []).map((row: { company: string }) => row.company))];
}

export async function getRejectedCompanies(): Promise<string[]> {
  const { data, error } = await supabaseAdmin
    .from("jobs")
    .select("company")
    .eq("status", "rejected");

  if (error) throw new Error(`Failed to fetch rejected companies: ${error.message}`);
  return [...new Set((data ?? []).map((row: { company: string }) => row.company))];
}

export async function getLastScanTime(): Promise<string | null> {
  const { data, error } = await supabaseAdmin
    .from("jobs")
    .select("date_found")
    .order("date_found", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) return null;
  return data?.date_found ?? null;
}
