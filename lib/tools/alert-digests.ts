import "server-only";

import { isEmailConfigured, sendEmail } from "@/lib/email/mailer";
import { getFirebaseAdminPushStatus, sendPushToUser } from "@/lib/notifications/push";
import { getGoldPriceSnapshot } from "@/lib/goldverse/gold-price";
import { getSilverPriceSnapshot } from "@/lib/goldverse/silver-price";
import { getGovtJobsCached } from "@/lib/jobs/data";
import { OFFICIAL_JOB_PORTALS } from "@/lib/jobs/official-portals";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { PRODUCTION_SITE_URL as site } from "@/lib/site-config";
import type { AlertSubscriptionRecord } from "./alerts-store";
import { listActiveExamPresets } from "./exam-preset-store";

type Subscription = AlertSubscriptionRecord & { key: string };
type Digest = { subject: string; lines: string[]; links: { label: string; url: string }[] };
const dayMs = 86_400_000;
const istOffset = 330 * 60_000;
const batchSize = 100;
const attemptLimit = 16;
const digestPaths = {
  job_alerts: "/jobs",
  exam_alerts: "/tools/docverse/exam-documents",
  gold_price_alerts: "/goldverse",
} as const;

async function sendDigestPush(sub: Subscription, digest: Digest) {
  const account = await prisma.user.findFirst({
    where: { email: { equals: sub.email, mode: "insensitive" }, emailVerified: { not: null }, banned: false },
    select: { id: true },
  });
  if (!account) return;
  const hi = sub.locale === "hi";
  await sendPushToUser(account.id, {
    title: digest.subject,
    body: hi ? "आपका डाइजेस्ट ईमेल पर भेज दिया गया है।" : "Your digest is in your inbox.",
    link: `${hi ? "/hi" : ""}${digestPaths[sub.topic]}`,
  });
}

function periods(now: Date) {
  const ist = new Date(now.getTime() + istOffset);
  const today = ist.toISOString().slice(0, 10);
  const fridayDistance = (ist.getUTCDay() + 2) % 7;
  const friday = new Date(ist.getTime() - fridayDistance * dayMs).toISOString().slice(0, 10);
  return {
    open: ist.getUTCHours() >= 9 && ist.getUTCHours() < 22,
    daily: today,
    weekly: friday,
    weeklyCutoff: Date.parse(`${friday}T09:00:00+05:30`),
    retryWindow: Math.floor(now.getTime() / (2 * 60 * 60_000)),
  };
}

function unsubscribeUrl(sub: Subscription) {
  return `${site}${sub.locale === "hi" ? "/hi" : ""}/tools/alerts?unsubscribe=${encodeURIComponent(sub.unsubscribeToken)}`;
}

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function keywords(text: string) {
  return text.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter((word) => word.length > 1) ?? [];
}

function matches(text: string, preference: string) {
  const all = new Set(keywords(text));
  const requested = keywords(preference);
  return !requested.length || requested.some((word) => all.has(word));
}

function examDigest(sub: Subscription, presets: Awaited<ReturnType<typeof listActiveExamPresets>>, now: Date): Digest {
  const hi = sub.locale === "hi";
  const date = new Intl.DateTimeFormat(hi ? "hi-IN" : "en-IN", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
  });
  const upcoming = presets.flatMap((preset) => {
    const deadline = Date.parse(preset.desk?.deadlineIso ?? "");
    if (!(deadline > now.getTime()) || !matches(`${preset.exam} ${preset.desk?.hindiExam || ""}`, sub.preference)) return [];
    return [{ preset, deadline }];
  }).sort((a, b) => a.deadline - b.deadline).slice(0, 6);
  return {
    subject: hi ? "ContentVerse | परीक्षा की अंतिम तारीखें" : "ContentVerse | Exam deadline digest",
    lines: [
      ...(upcoming.length
        ? upcoming.map(({ preset, deadline }) => `${hi ? preset.desk?.hindiExam || preset.exam : preset.exam} — ${date.format(deadline)} IST`)
        : [hi ? "हमारी सत्यापित सूची में अभी आपकी पसंद से मेल खाती कोई आगामी अंतिम तारीख नहीं है।" : "Our verified list has no upcoming deadline matching your preference right now."]),
      hi ? "सबमिट करने से पहले आधिकारिक नोटिस में फोटो और हस्ताक्षर का फॉर्मेट, आकार और लाइव फोटो नियम देखें।"
        : "Before applying, check the photo, signature and live photo instructions in the official notice.",
    ],
    links: [
      ...upcoming.map(({ preset }) => ({ label: preset.exam, url: preset.source })),
      { label: "UPSC", url: "https://upsc.gov.in/" },
      { label: "SSC", url: "https://ssc.gov.in/" },
      { label: hi ? "फोटो और हस्ताक्षर टूल" : "Exam photo and signature tools", url: `${site}${hi ? "/hi" : ""}/tools/docverse/exam-documents` },
    ],
  };
}

function officialLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      /(?:^|\.)(?:gov\.in|nic\.in|ibps\.in)$/.test(url.hostname);
  } catch { return false; }
}

function jobsDigest(sub: Subscription, jobs: Awaited<ReturnType<typeof getGovtJobsCached>>): Digest {
  const hi = sub.locale === "hi";
  const notices = jobs.source === "live" ? jobs.listings
    .filter(({ title, link }) => officialLink(link) && matches(title, sub.preference)).slice(0, 6) : [];
  const selectedPortals = OFFICIAL_JOB_PORTALS.filter(({ title }) => matches(title, sub.preference));
  return {
    subject: hi ? "ContentVerse | नौकरी डाइजेस्ट" : "ContentVerse | Job alerts digest",
    lines: [hi ? "आवेदन की तारीख और पात्रता की पुष्टि सीधे भर्ती पोर्टल पर करें।" : "Check eligibility and closing dates on the recruiting organisation's website before applying."],
    links: [
      ...notices.map(({ title, link }) => ({ label: title, url: link })),
      ...(selectedPortals.length ? selectedPortals : OFFICIAL_JOB_PORTALS.slice(0, 4)).map(({ title, link }) => ({ label: title, url: link })),
      { label: hi ? "प्राइवेट नौकरियां देखें" : "Browse private job listings", url: `${site}${hi ? "/hi" : ""}/jobs/private` },
    ],
  };
}

function goldDigest(
  sub: Subscription,
  [gold, silver]: [Awaited<ReturnType<typeof getGoldPriceSnapshot>>, Awaited<ReturnType<typeof getSilverPriceSnapshot>>],
  now: Date,
): Digest | null {
  const hi = sub.locale === "hi";
  const currency = new Intl.NumberFormat(hi ? "hi-IN" : "en-IN", { style: "currency", currency: "INR" });
  const timestamp = new Intl.DateTimeFormat(hi ? "hi-IN" : "en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });
  const fresh = (time: string) => Date.parse(time) > now.getTime() - 72 * 3600_000;
  const cities = gold.rates.filter((row) => matches(row.city, sub.preference));
  const selected = cities.length ? cities : gold.rates.slice(0, 3);
  const goldLines = !gold.isIndicative && fresh(gold.updatedAt)
    ? selected.slice(0, 4).map(({ city, gold22k, gold24k }) =>
      `${city} · 22K ${currency.format(gold22k)} · 24K ${currency.format(gold24k)} / 10 g · ${timestamp.format(Date.parse(gold.updatedAt))}`)
    : [];
  const silverLine = !silver.isIndicative && fresh(silver.updatedAt)
    ? [`${hi ? "चांदी" : "Silver"} · ${currency.format(silver.perKg)} / kg · ${timestamp.format(Date.parse(silver.updatedAt))}`] : [];
  if (!goldLines.length && !silverLine.length) return null;
  return {
    subject: hi ? "ContentVerse | सोने और चांदी के भाव" : "ContentVerse | Gold and silver rate digest",
    lines: [
      ...goldLines,
      ...silverLine,
      hi ? "ये बाज़ार के अनुमान हैं। ज्वेलर से अंतिम भाव और शुल्क की पुष्टि करें।" : "These are market estimates. Confirm the final quote and charges with your jeweller.",
    ],
    links: [{ label: "GoldVerse", url: `${site}${hi ? "/hi" : ""}/goldverse` }],
  };
}

export async function sendToolAlertDigests({ dryRun = false, now = new Date() } = {}) {
  if (!isDatabaseConfigured() || !isEmailConfigured()) throw new Error("Tool alerts require database and email.");
  const slots = periods(now);
  const pushConfigured = !dryRun && getFirebaseAdminPushStatus().configured;
  const result = { eligible: 0, sent: 0, failed: 0, skipped: 0, dryRun };
  if (!slots.open && !dryRun) return result;

  let cursor: string | undefined;
  let examined = 0;
  let attempts = 0;
  let exams: ReturnType<typeof listActiveExamPresets> | undefined;
  let jobs: ReturnType<typeof getGovtJobsCached> | undefined;
  let metals: Promise<[Awaited<ReturnType<typeof getGoldPriceSnapshot>>, Awaited<ReturnType<typeof getSilverPriceSnapshot>>]> | undefined;

  while (attempts < attemptLimit) {
    const rows = await prisma.siteSetting.findMany({
      where: { key: { startsWith: "alerts.sub." }, valueJson: { path: ["active"], equals: true } },
      select: { key: true, valueJson: true },
      orderBy: { key: "asc" },
      take: batchSize,
      ...(cursor ? { cursor: { key: cursor }, skip: 1 } : {}),
    });
    if (!rows.length) break;
    examined += rows.length;
    const subscribers = rows.map(({ key, valueJson }) => ({ key, ...(valueJson as unknown as AlertSubscriptionRecord) }))
      .filter((sub) => sub.consent === true && !!sub.unsubscribeToken &&
        (sub.frequency === "daily" || (sub.frequency === "weekly" && Date.parse(sub.subscribedAt) <= slots.weeklyCutoff)));
    result.eligible += subscribers.length;
    if (!dryRun) {
      const planned = subscribers.map((sub) => {
        const key = `tool-digest:${sub.key}:${sub.frequency}:${slots[sub.frequency]}`;
        return { sub, key, backoff: `${key}:failed:${slots.retryWindow}` };
      });
      const dispatched = new Set((await prisma.alertDispatch.findMany({
        where: { alertKey: { in: planned.flatMap(({ key, backoff }) => [key, backoff]) } },
        select: { alertKey: true },
      })).map(({ alertKey }) => alertKey));

      for (const { sub, key, backoff } of planned) {
        if (attempts >= attemptLimit) break;
        if (dispatched.has(key) || dispatched.has(backoff)) continue;
        const digest = sub.topic === "exam_alerts"
          ? examDigest(sub, await (exams ??= listActiveExamPresets()), now)
          : sub.topic === "job_alerts"
            ? jobsDigest(sub, await (jobs ??= getGovtJobsCached("jobs")))
            : goldDigest(sub, await (metals ??= Promise.all([getGoldPriceSnapshot(), getSilverPriceSnapshot()])), now);
        if (!digest) {
          result.skipped++;
          continue;
        }
        const current = await prisma.siteSetting.findUnique({ where: { key: sub.key }, select: { valueJson: true } });
        const latest = current?.valueJson as unknown as AlertSubscriptionRecord | undefined;
        if (!latest?.active || !latest.consent || latest.updatedAt !== sub.updatedAt) continue;
        const { count } = await prisma.alertDispatch.createMany({ data: { alertKey: key }, skipDuplicates: true });
        if (!count) continue;
        attempts++;

        const unsubscribe = unsubscribeUrl(sub);
        const unsubscribeLabel = sub.locale === "hi" ? "अनसब्सक्राइब करें" : "Unsubscribe";
        const links = digest.links.map(({ label, url }) => `<li><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></li>`).join("");
        const text = [...digest.lines, ...digest.links.map(({ label, url }) => `${label}: ${url}`), `${unsubscribeLabel}: ${unsubscribe}`].join("\n\n");
        const sent = await sendEmail({
          to: sub.email,
          subject: digest.subject,
          html: `${digest.lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("")}<ul>${links}</ul><p><a href="${unsubscribe}">${unsubscribeLabel}</a></p>`,
          text,
        }).catch(() => false);
        if (sent) {
          result.sent++;
          if (pushConfigured) {
            await sendDigestPush(sub, digest).catch((error) => console.error("[tool-digest] Push failed", error));
          }
        } else {
          result.failed++;
          await prisma.$transaction([
            prisma.alertDispatch.createMany({ data: { alertKey: backoff }, skipDuplicates: true }),
            prisma.alertDispatch.deleteMany({ where: { alertKey: key } }),
          ]);
        }
      }
    }

    cursor = rows.at(-1)?.key;
    if (rows.length < batchSize) break;
  }
  return { ...result, examined };
}
