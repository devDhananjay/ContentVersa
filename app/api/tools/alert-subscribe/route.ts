import { NextResponse } from "next/server";
import { z } from "zod";
import { discardAlertConfirmation, requestAlertConfirmation } from "@/lib/tools/alerts-store";
import { ALERT_LABELS, ALERT_TOPICS } from "@/lib/tools/alert-topics";
import { checkRateLimit, clientIpFromRequest } from "@/lib/tools/rate-limit";
import { isEmailConfigured, sendEmail } from "@/lib/email/mailer";
import { PRODUCTION_SITE_URL } from "@/lib/site-config";

const schema = z.object({
  topic: z.enum(ALERT_TOPICS),
  email: z.string().trim().email().max(120),
  frequency: z.enum(["daily", "weekly"]),
  preference: z.string().trim().max(120).optional(),
  locale: z.enum(["en", "hi"]).default("en"),
  consent: z.literal(true),
});

export async function POST(req: Request) {
  const limit = checkRateLimit(`alert-sub:${clientIpFromRequest(req)}`, 15, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many subscription attempts. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and confirm explicit consent." }, { status: 400 });
  }
  const input = parsed.data;
  const hi = input.locale === "hi";
  try {
    if (!isEmailConfigured()) throw new Error("Email is unavailable.");
    const pending = await requestAlertConfirmation(input);
    if (pending) {
      const link = `${PRODUCTION_SITE_URL}${hi ? "/hi" : ""}/tools/alerts?confirm=${pending.token}`;
      const topic = ALERT_LABELS[input.topic][input.locale];
      const instruction = hi
        ? `${topic} शुरू करने के लिए नीचे दिए गए लिंक से पुष्टि करें। लिंक 24 घंटे तक मान्य है।`
        : `Confirm your request for ${topic.toLowerCase()}. This link expires in 24 hours.`;
      const action = hi ? "अलर्ट की पुष्टि करें" : "Confirm alerts";
      const sent = await sendEmail({
        to: input.email,
        subject: hi ? "ContentVerse अलर्ट की पुष्टि करें" : "Confirm your ContentVerse alert",
        html: `<p>${instruction}</p><p><a href="${link}">${action}</a></p>`,
        text: `${instruction}\n\n${link}`,
      }).catch(() => false);
      if (!sent) {
        await discardAlertConfirmation(pending.pendingKey, pending.token);
        throw new Error("Email could not be sent.");
      }
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({
      error: hi ? "अलर्ट अभी सेट नहीं हो सका। कृपया थोड़ी देर बाद फिर कोशिश करें।" : "The alert could not be set up. Please try again shortly.",
    }, { status: 503 });
  }
}
