import { NextResponse } from "next/server";
import {
  sendInactiveReaderReminders,
  sendTrendingArticleAlert,
  sendWeeklyDigest,
  sendCreatorWeeklyDigest,
  sendMorningBriefing,
} from "@/lib/notifications/cron";
import { sendPublicBrowserDigests, sendToolAlertDigests } from "@/lib/tools/alert-digests";
import { sendNewUserOnboardingNudges } from "@/lib/notifications/new-user-nudge";

const JOBS = [
  "inactive",
  "trending",
  "weekly",
  "onboarding",
  "creator",
  "briefing",
  "tool-alerts",
] as const;

function authorize(req: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const header = req.headers.get("authorization");
  const bearer = header?.startsWith("Bearer ") ? header.slice(7) : null;
  const query = new URL(req.url).searchParams.get("secret");
  return bearer === secret || query === secret;
}

export async function GET(req: Request) {
  if (!authorize(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const job = new URL(req.url).searchParams.get("job");
  if (!job || !JOBS.includes(job as (typeof JOBS)[number])) {
    return NextResponse.json(
      {
        error:
          "Invalid job. Use ?job=inactive|trending|weekly|onboarding|creator|briefing|tool-alerts",
      },
      { status: 400 }
    );
  }

  try {
    if (job === "tool-alerts") {
      const dryRun = new URL(req.url).searchParams.get("dryRun") === "1";
      const [email, browser] = await Promise.allSettled([
        sendToolAlertDigests({ dryRun }),
        sendPublicBrowserDigests({ dryRun }),
      ]);
      if (email.status === "rejected") throw email.reason;
      if (browser.status === "rejected") throw browser.reason;
      return NextResponse.json({ ok: true, job, ...email.value, browser: browser.value });
    }
    if (job === "inactive") {
      const result = await sendInactiveReaderReminders();
      return NextResponse.json({ ok: true, job, ...result });
    }
    if (job === "trending") {
      const result = await sendTrendingArticleAlert();
      return NextResponse.json({ ok: true, job, ...result });
    }
    if (job === "onboarding") {
      const result = await sendNewUserOnboardingNudges();
      return NextResponse.json({ ok: true, job, ...result });
    }
    if (job === "creator") {
      const result = await sendCreatorWeeklyDigest();
      return NextResponse.json({ ok: true, job, ...result });
    }
    if (job === "briefing") {
      const result = await sendMorningBriefing();
      return NextResponse.json({ ok: true, job, ...result });
    }
    const result = await sendWeeklyDigest();
    return NextResponse.json({ ok: true, job, ...result });
  } catch (err) {
    console.error("[cron notifications]", err);
    return NextResponse.json({ error: "Cron failed" }, { status: 500 });
  }
}
