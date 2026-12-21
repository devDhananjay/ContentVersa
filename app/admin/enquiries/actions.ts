"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { resolveSessionRole } from "@/lib/auth/resolve-session-role";
import { isEmailConfigured, sendEmail } from "@/lib/email/mailer";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { SITE } from "@/lib/seo";
import { listAlertSubscriptions, updateBusinessEnquiry, type AlertTopic } from "@/lib/tools/alerts-store";

async function requireAdmin() {
  const user = await getCurrentUser();
  const role = user && (await resolveSessionRole(user));
  return user && (role === "ADMIN" || role === "SUPER_ADMIN") ? user : null;
}

export async function updateEnquiryAction(form: FormData) {
  const user = await requireAdmin();
  if (!user) return { ok: false, message: "Admin access required." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database is not configured." };

  const key = String(form.get("key") || "");
  const status = String(form.get("status") || "reviewed") as "new" | "reviewed" | "contacted" | "closed";
  const followUpNotes = String(form.get("followUpNotes") || "").slice(0, 1000);
  const sendReply = form.get("sendReply") === "on";
  const replyEmail = String(form.get("replyEmail") || "").trim();
  const replyMessage = String(form.get("replyMessage") || "").trim();

  let lastEmailedAt: string | undefined;
  let mailNote = "";
  if (sendReply && replyEmail && replyMessage) {
    const sent = await sendEmail({
      to: replyEmail,
      subject: "Follow-up on your ContentVerse India enquiry",
      html: `<p>${replyMessage.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br/>")}</p>`,
      text: replyMessage,
    });
    if (sent) {
      lastEmailedAt = new Date().toISOString();
      mailNote = " Follow-up email sent.";
    } else {
      mailNote = isEmailConfigured() ? " Email delivery failed." : " SMTP not configured (reply not emailed).";
    }
  }

  const ok = await updateBusinessEnquiry(key, { status, followUpNotes, reviewedBy: user.sub, lastEmailedAt });
  revalidatePath("/admin/enquiries");
  return { ok, message: ok ? `Enquiry updated.${mailNote}` : "Enquiry not found." };
}

export async function dispatchAlertDigestAction(form: FormData) {
  const user = await requireAdmin();
  if (!user) return { ok: false, message: "Admin access required." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database is not configured." };

  const topic = String(form.get("topic") || "job_alerts") as AlertTopic;
  const subject = String(form.get("subject") || "").trim();
  const body = String(form.get("body") || "").trim();
  const testEmail = String(form.get("testEmail") || "").trim();
  if (!subject || !body) return { ok: false, message: "Subject and message body are required." };

  if (!isEmailConfigured()) return { ok: false, message: "SMTP is unavailable. No digest was sent." };
  const subs = (await listAlertSubscriptions()).filter((s) => s.active && s.consent && s.topic === topic);
  const recipients = testEmail
    ? [{ email: testEmail, unsubscribeToken: null }]
    : subs.map((s) => ({ email: s.email, unsubscribeToken: s.unsubscribeToken }));

  if (!recipients.length) return { ok: false, message: "No active subscribers for this topic." };

  let sent = 0;
  let failed = 0;
  for (const r of recipients) {
    const unsubLink = r.unsubscribeToken ? `${SITE.url}/tools/alerts?unsubscribe=${encodeURIComponent(r.unsubscribeToken)}` : null;
    const htmlFooter = unsubLink ? `You opted in on ContentVerse India. <a href="${unsubLink}">Unsubscribe</a>` : "This is a test preview.";
    const ok = await sendEmail({
      to: r.email,
      subject,
      html: `<p>${body.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br/>")}</p><hr/><p style="font-size:12px;color:#666">${htmlFooter}</p>`,
      text: `${body}\n\n${unsubLink ? `Unsubscribe: ${unsubLink}` : "This is a test preview."}`,
    });
    if (ok) sent++;
    else failed++;
  }

  await prisma.siteSetting.create({
    data: {
      key: `audit.log.${Date.now()}.${randomUUID().slice(0, 8)}`,
      valueJson: { actorId: user.sub, action: "dispatch_alert_digest", topic, sent, failed, testMode: Boolean(testEmail), at: new Date().toISOString() },
    },
  });
  revalidatePath("/admin/enquiries");
  return {
    ok: sent > 0,
    message: `Digest dispatch finished: ${sent} sent, ${failed} failed.`,
  };
}
