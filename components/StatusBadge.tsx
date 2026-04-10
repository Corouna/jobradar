import type { JobStatus } from "@/lib/types";

const STATUS_CONFIG: Record<
  JobStatus,
  { label: string; className: string }
> = {
  new: {
    label: "New",
    className: "bg-zinc-100 text-zinc-600 border border-zinc-200",
  },
  apply: {
    label: "Apply",
    className: "bg-blue-50 text-blue-700 border border-blue-200",
  },
  applied: {
    label: "Applied",
    className: "bg-purple-50 text-purple-700 border border-purple-200",
  },
  interview: {
    label: "Interview",
    className: "bg-amber-50 text-amber-700 border border-amber-200",
  },
  offer: {
    label: "Offer",
    className: "bg-green-50 text-green-700 border border-green-200",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-50 text-red-600 border border-red-200",
  },
};

interface StatusBadgeProps {
  status: JobStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${config.className}`}
    >
      {config.label}
    </span>
  );
}
