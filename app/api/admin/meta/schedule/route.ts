import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/auth/require-admin-api";
import { publishMetaScheduleSlot } from "@/lib/meta/schedule-runner";
import { getTodayMetaSchedule } from "@/lib/meta/social-schedule-status";
import { isMetaScheduleSlotId } from "@/lib/meta/social-schedule";

export const maxDuration = 180;

const BodySchema = z.object({
  slotId: z.string().min(1),
});

function authError(err: unknown) {
  if (err instanceof Error && err.message === "FORBIDDEN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }
  if (err instanceof Error && err.message === "UNAUTHENTICATED") {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return null;
}

export async function GET() {
  try {
    await requireAdminApi();
    return NextResponse.json(await getTodayMetaSchedule());
  } catch (err) {
    return authError(err) ?? NextResponse.json({ error: "Failed to load today's schedule" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdminApi();
    const body = BodySchema.parse(await req.json());
    if (!isMetaScheduleSlotId(body.slotId)) {
      return NextResponse.json({ error: "Unknown schedule slot" }, { status: 400 });
    }

    const result = await publishMetaScheduleSlot(body.slotId);
    const schedule = await getTodayMetaSchedule();
    return NextResponse.json(
      { ...result, schedule },
      { status: result.ok ? 200 : 502 }
    );
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }
    const known = authError(err);
    if (known) return known;
    const message = err instanceof Error ? err.message : "Manual publish failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
