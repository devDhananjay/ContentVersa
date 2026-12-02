import { NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail } from "@/lib/email/mailer";
import { CONTACT_EMAIL } from "@/lib/site-contact";

/** Only these inboxes can be targeted via partner bridge (anti open-relay). */
const ALLOWED_TO = new Set(
  [
    CONTACT_EMAIL,
    "info@yogovoyage.com",
    process.env.PARTNER_MAIL_YOGO?.trim() || "",
  ]
    .map((e) => e.toLowerCase())
    .filter(Boolean),
);

const Schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  subject: z.string().min(1).max(200),
  message: z.string().min(10).max(5000),
  to: z.string().email().optional(),
  brand: z.string().max(80).optional(),
});

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Partner mail bridge — ContentVerse SMTP se bhejta hai,
 * destination allowlisted inbox (e.g. info@yogovoyage.com).
 */
export async function POST(req: Request) {
  try {
    const body = Schema.parse(await req.json());
    const requestedTo = (body.to || "").trim().toLowerCase();
    const to = ALLOWED_TO.has(requestedTo) ? requestedTo : CONTACT_EMAIL;
    const brand = body.brand?.trim() || "Partner";

    const html = `
      <h2>${escapeHtml(brand)} — new form enquiry</h2>
      <p><strong>Deliver to:</strong> ${escapeHtml(to)}</p>
      <p><strong>Name:</strong> ${escapeHtml(body.name)}</p>
      <p><strong>Email:</strong> <a href="mailto:${escapeHtml(body.email)}">${escapeHtml(body.email)}</a></p>
      <p><strong>Subject:</strong> ${escapeHtml(body.subject)}</p>
      <hr />
      <p style="white-space:pre-wrap">${escapeHtml(body.message)}</p>
    `;

    const sent = await sendEmail({
      to,
      subject: body.subject.startsWith("[")
        ? body.subject
        : `[${brand}] ${body.subject}`,
      html,
      text: `Brand: ${brand}\nTo: ${to}\nFrom: ${body.name} <${body.email}>\nSubject: ${body.subject}\n\n${body.message}`,
      replyTo: body.email,
    });

    console.info("[partner-mail]", {
      at: new Date().toISOString(),
      brand,
      to,
      from: body.email,
      emailed: sent,
    });

    if (!sent) {
      return NextResponse.json(
        { ok: false, error: "Could not send email right now." },
        { status: 503 },
      );
    }

    return NextResponse.json({ ok: true, emailed: true, to });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { ok: false, error: "Please fill all fields correctly" },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { ok: false, error: "Failed to send" },
      { status: 500 },
    );
  }
}
