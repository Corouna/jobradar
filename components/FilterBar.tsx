"use client";

import type { JobStatus } from "@/lib/types";

export type SortOption = "date_desc" | "score_desc";

const STATUS_OPTIONS: { value: "all" | JobStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "apply", label: "Apply" },
  { value: "applied", label: "Applied" },
  { value: "interview", label: "Interview" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Rejected" },
];

interface FilterBarProps {
  activeStatus: "all" | JobStatus;
  activeSort: SortOption;
  onStatusChange: (status: "all" | JobStatus) => void;
  onSortChange: (sort: SortOption) => void;
  totalCount: number;
}

export function FilterBar({
  activeStatus,
  activeSort,
  onStatusChange,
  onSortChange,
  totalCount,
}: FilterBarProps) {
  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-1">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onStatusChange(opt.value)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              activeStatus === opt.value
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:bg-zinc-100"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <span className="text-sm text-zinc-400">{totalCount} roles</span>
        <select
          value={activeSort}
          onChange={(e) => onSortChange(e.target.value as SortOption)}
          className="text-sm border border-zinc-200 rounded-md px-2 py-1.5 bg-white text-zinc-700 focus:outline-none focus:ring-2 focus:ring-zinc-900"
        >
          <option value="date_desc">Date found</option>
          <option value="score_desc">Score (high to low)</option>
        </select>
      </div>
    </div>
  );
}
