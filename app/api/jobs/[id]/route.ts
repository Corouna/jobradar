import { NextRequest, NextResponse } from "next/server";
import { updateJobStatus } from "@/lib/supabase";
import type { JobStatus } from "@/lib/types";

const VALID_STATUSES: JobStatus[] = [
  "new",
  "apply",
  "applied",
  "interview",
  "offer",
  "rejected",
];

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  const { id } = params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { status, notes } = body as Record<string, unknown>;

  if (!status || !VALID_STATUSES.includes(status as JobStatus)) {
    return NextResponse.json(
      { error: `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}` },
      { status: 400 }
    );
  }

  if (notes !== undefined && typeof notes !== "string") {
    return NextResponse.json({ error: "Notes must be a string" }, { status: 400 });
  }

  try {
    const updated = await updateJobStatus(
      id,
      status as JobStatus,
      notes as string | undefined
    );
    return NextResponse.json(updated);
  } catch (err) {
    console.error("Failed to update job:", err);
    return NextResponse.json(
      { error: "Failed to update job", details: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}
