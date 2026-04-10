"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { JobCard } from "@/components/JobCard";
import { FilterBar, type SortOption } from "@/components/FilterBar";
import { ScanButton } from "@/components/ScanButton";
import type { Job, JobStatus, RateLimit } from "@/lib/types";

export default function DashboardPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<"all" | JobStatus>("all");
  const [activeSort, setActiveSort] = useState<SortOption>("date_desc");
  const [rateLimits, setRateLimits] = useState<RateLimit[]>([]);

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch("/api/jobs", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load jobs");
      const data = await res.json() as Job[];
      setJobs(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchJobs();
  }, [fetchJobs]);

  function handleStatusChange(id: string, newStatus: JobStatus) {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, status: newStatus } : j))
    );
  }

  const filtered = useMemo(() => {
    let result = activeStatus === "all" ? jobs : jobs.filter((j) => j.status === activeStatus);

    if (activeSort === "score_desc") {
      result = [...result].sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
    }
    // date_desc is already the default from the API

    return result;
  }, [jobs, activeStatus, activeSort]);

  // Stats
  const stats = useMemo(() => ({
    total: jobs.length,
    applyRecommended: jobs.filter((j) => j.recommendation === "apply").length,
    applied: jobs.filter((j) => j.status === "applied").length,
    interviews: jobs.filter((j) => j.status === "interview").length,
  }), [jobs]);

  const lastScan = useMemo(() => {
    if (jobs.length === 0) return null;
    const latest = jobs[0]?.date_found;
    if (!latest) return null;
    return new Date(latest).toLocaleDateString("en-MY", {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }, [jobs]);

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">
                JobRadar
              </h1>
              {lastScan && (
                <p className="text-sm text-zinc-400 mt-0.5">
                  Last scanned: {lastScan}
                </p>
              )}
            </div>
            <ScanButton onScanComplete={(rl) => { setRateLimits(rl); void fetchJobs(); }} />
          </div>

          {/* API rate limits */}
          {rateLimits.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-3">
              {rateLimits.map((rl) => {
                const pct = Math.round((rl.remaining / rl.limit) * 100);
                let color = "text-red-500";
                if (pct > 50) color = "text-green-600";
                else if (pct > 20) color = "text-yellow-500";
                const resetDate = rl.resetAt
                  ? new Date(Date.now() + Number(rl.resetAt) * 1000).toLocaleDateString("en-MY", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : null;
                return (
                  <div
                    key={rl.source}
                    className="flex items-center gap-2 text-xs bg-white border border-zinc-200 rounded-lg px-3 py-1.5"
                  >
                    <span className="font-medium text-zinc-700">{rl.source}</span>
                    <span className={`font-semibold ${color}`}>{rl.remaining}/{rl.limit} reqs left</span>
                    {resetDate && <span className="text-zinc-400">· resets {resetDate}</span>}
                  </div>
                );
              })}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <StatCard label="Total found" value={stats.total} />
            <StatCard label="Apply recommended" value={stats.applyRecommended} accent="blue" />
            <StatCard label="Applied" value={stats.applied} accent="purple" />
            <StatCard label="Interviews" value={stats.interviews} accent="amber" />
          </div>
        </div>

        {/* Filter bar */}
        <div className="mb-5">
          <FilterBar
            activeStatus={activeStatus}
            activeSort={activeSort}
            onStatusChange={setActiveStatus}
            onSortChange={setActiveSort}
            totalCount={filtered.length}
          />
        </div>

        {/* Content */}
        {loading && (
          <div className="text-center py-16 text-zinc-400 text-sm">
            Loading jobs...
          </div>
        )}

        {error && (
          <div className="text-center py-16 text-red-500 text-sm">{error}</div>
        )}

        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-16 text-zinc-400 text-sm">
            {activeStatus === "all"
              ? "No jobs found. Run a scan to get started."
              : `No jobs with status "${activeStatus}".`}
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="flex flex-col gap-3">
            {filtered.map((job) => (
              <JobCard key={job.id} job={job} onStatusChange={handleStatusChange} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: Readonly<{
  label: string;
  value: number;
  accent?: "blue" | "purple" | "amber";
}>) {
  const colorMap: Record<string, string> = {
    blue: "text-blue-700",
    purple: "text-purple-700",
    amber: "text-amber-700",
  };
  const valueColor = (accent ? colorMap[accent] : null) ?? "text-zinc-900";

  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-4">
      <div className={`text-2xl font-bold ${valueColor}`}>{value}</div>
      <div className="text-xs text-zinc-500 mt-0.5">{label}</div>
    </div>
  );
}
