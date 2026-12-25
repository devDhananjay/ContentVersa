import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/require-admin-api";
import { previewMetaSchedule } from "@/lib/meta/schedule-runner";
import { readMetaSchedulePreviewCache } from "@/lib/meta/schedule-preview";

export const maxDuration = 180;

function authError(err: unknown) {
  if (err instanceof Error && err.message === "FORBIDDEN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  if (err instanceof Error && err.message === "UNAUTHENTICATED") {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return null;
}

export async function GET(req: Request) {
  try {
    await requireAdminApi();
    const refresh = new URL(req.url).searchParams.get("refresh") === "1";
    const cached = await readMetaSchedulePreviewCache();
    if (!refresh && cached?.fresh) {
      return NextResponse.json(cached.payload);
    }

    const payload = await previewMetaSchedule();
    return NextResponse.json(payload);
  } catch (err) {
    const known = authError(err);
    if (known) return known;
    const cached = await readMetaSchedulePreviewCache();
    if (cached) return NextResponse.json(cached.payload);
    const message = err instanceof Error ? err.message : "Failed to load post previews";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
