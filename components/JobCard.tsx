"use client";

import { useState } from "react";
import { StatusBadge } from "./StatusBadge";
import type { Job, JobStatus } from "@/lib/types";
import { resumes } from "@/lib/resumes";

const SCORE_COLOR = (score: number) => {
  if (score >= 4.0) return "text-green-700 bg-green-50 border-green-200";
  if (score >= 3.0) return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-red-600 bg-red-50 border-red-200";
};

const STATUS_OPTIONS: JobStatus[] = [
  "new",
  "apply",
  "applied",
  "interview",
  "offer",
  "rejected",
];

interface JobCardProps {
  job: Job;
  onStatusChange: (id: string, status: JobStatus) => void;
}

export function JobCard({ job, onStatusChange }: JobCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);

  const resumeLabel = job.recommended_resume
    ? resumes[job.recommended_resume]?.label ?? job.recommended_resume
    : null;

  async function handleStatusChange(newStatus: JobStatus) {
    if (newStatus === job.status) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/jobs/${job.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to update");
      onStatusChange(job.id, newStatus);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  }

  const dateFound = new Date(job.date_found).toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="bg-white border border-zinc-200 rounded-xl p-5 hover:border-zinc-300 transition-colors">
      {/* Top row */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-zinc-900 text-base leading-tight">
              {job.title}
            </h3>
            {job.recommendation === "apply" && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                Apply
              </span>
            )}
            {job.recommendation === "skip" && (
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-100 text-zinc-500 border border-zinc-200">
                Skip
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span className="font-medium text-zinc-700 text-sm">{job.company}</span>
            {job.location && (
              <>
                <span className="text-zinc-300">·</span>
                <span className="text-zinc-400 text-sm">{job.location}</span>
              </>
            )}
            {job.source && (
              <>
                <span className="text-zinc-300">·</span>
                <span className="text-zinc-400 text-sm">{job.source}</span>
              </>
            )}
          </div>
        </div>

        {/* Score */}
        {job.score !== null && (
          <div
            className={`flex-shrink-0 px-2.5 py-1 rounded-lg border text-sm font-bold ${SCORE_COLOR(job.score)}`}
          >
            {job.score.toFixed(1)}
          </div>
        )}
      </div>

      {/* Resume recommendation */}
      {resumeLabel && (
        <div className="mt-3">
          <span className="text-xs text-zinc-500">
            Use:{" "}
            <span className="font-medium text-zinc-700">{resumeLabel}</span>
          </span>
        </div>
      )}

      {/* Match reason */}
      {job.match_reason && (
        <div className="mt-2">
          <p
            className={`text-sm text-zinc-600 leading-relaxed ${
              !expanded ? "line-clamp-2" : ""
            }`}
          >
            {job.match_reason}
          </p>
          {job.match_reason.length > 120 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-xs text-zinc-400 hover:text-zinc-600 mt-1 transition-colors"
            >
              {expanded ? "Show less" : "Show more"}
            </button>
          )}
        </div>
      )}

      {/* Bottom row */}
      <div className="flex items-center justify-between gap-3 mt-4 flex-wrap">
        <div className="flex items-center gap-2">
          <StatusBadge status={job.status} />
          <select
            value={job.status}
            onChange={(e) => handleStatusChange(e.target.value as JobStatus)}
            disabled={updating}
            className="text-xs border border-zinc-200 rounded-md px-2 py-1 bg-white text-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-900 disabled:opacity-50"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400">{dateFound}</span>
          {job.url && (
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-900 transition-colors"
            >
              View posting
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
