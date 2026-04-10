"use client";

import { useState } from "react";

interface RateLimit {
  source: string;
  limit: number;
  remaining: number;
  resetAt: string | null;
}

interface ScanResult {
  scanned: number;
  saved: number;
  skipped: number;
  errors: number;
  rateLimits: RateLimit[];
}

interface ScanButtonProps {
  readonly onScanComplete: (rateLimits: RateLimit[]) => void;
}

export function ScanButton({ onScanComplete }: ScanButtonProps) {
  const [scanning, setScanning] = useState(false);
  const [lastResult, setLastResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleScan() {
    setScanning(true);
    setError(null);
    setLastResult(null);

    try {
      const res = await fetch("/api/scan-now", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Scan failed");
      }

      const data = await res.json() as { result: ScanResult };
      setLastResult(data.result);
      onScanComplete(data.result.rateLimits);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setScanning(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleScan}
        disabled={scanning}
        className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 text-white text-sm font-medium rounded-lg hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {scanning ? (
          <>
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Scanning...
          </>
        ) : (
          <>
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Scan Now
          </>
        )}
      </button>

      {lastResult && (
        <span className="text-xs text-zinc-500">
          Found {lastResult.scanned}, saved {lastResult.saved}, skipped {lastResult.skipped}
          {lastResult.errors > 0 && `, ${lastResult.errors} errors`}
        </span>
      )}

      {error && (
        <span className="text-xs text-red-500">{error}</span>
      )}
    </div>
  );
}
