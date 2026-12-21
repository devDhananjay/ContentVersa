import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { financeToolsMap } from "../../lib/tools/finance-tools";
import { businessCalcMap } from "../../lib/tools/business-tools";
import { educationCalcMap } from "../../lib/tools/education-tools";
import { goldCalcMap } from "../../lib/tools/gold-tools";
import { extractSelectablePdfText } from "../../lib/tools/pdf-extract-engine";
import { POST as pdfExtractPost } from "../../app/api/tools/pdf-extract/route";
import { POST as alertSubscribePost } from "../../app/api/tools/alert-subscribe/route";
import { POST as alertUnsubscribePost } from "../../app/api/tools/alert-unsubscribe/route";
import { POST as enquiryPost } from "../../app/api/tools/business-enquiry/route";
import { runToiNewsIngest } from "../../lib/seo/toi-news-ingest";
import { prisma } from "../../lib/prisma";
import { getFeaturedCreatorsHybrid } from "../../lib/data/blog-db";
import { confirmAlertSubscription, listAlertSubscriptions, requestAlertConfirmation, updateBusinessEnquiry } from "../../lib/tools/alerts-store";

async function main() {
  // 1. XIRR Tests
  const xirr = financeToolsMap.get("xirr")!;
  const r900 = xirr.compute({ cashflows: "2025-01-01,-100; 2026-01-01,1000" });
  assert.equal(r900.error, undefined);
  assert.equal(r900.metrics[0].value, "900.00%", `Expected 900.00%, got ${r900.metrics[0].value}`);

  const rNeg = xirr.compute({ cashflows: "2025-01-01,-1000; 2026-01-01,10" });
  assert.equal(rNeg.metrics[0].value, "-99.00%");

  const rSameDay = xirr.compute({ cashflows: "2026-01-01,-100; 2026-01-01,200" });
  assert.ok(rSameDay.error && /distinct dates/i.test(rSameDay.error), "Same-day XIRR must be rejected");

  const rBadDate = xirr.compute({ cashflows: "2026-02-30,-100; 2026-06-01,200" });
  assert.ok(rBadDate.error && /does not exist/i.test(rBadDate.error), "Invalid calendar date must be rejected");

  const rUnsolvable = xirr.compute({ cashflows: "2025-01-01,100; 2026-01-01,200" });
  assert.ok(rUnsolvable.error, "All-positive cashflows must be rejected");

  // 2. Worked Calculator Examples
  const grat = financeToolsMap.get("gratuity")!.compute({ basicDa: 50000, years: 7, covered: true });
  assert.equal(grat.metrics[0].value, "₹2,01,923");

  const esi = financeToolsMap.get("esi")!.compute({ gross: 18000, ceiling: 21000 });
  assert.equal(esi.metrics[0].value, "Eligible");
  assert.equal(esi.metrics[1].value, "₹135");
  assert.equal(esi.metrics[2].value, "₹585");

  const hra = financeToolsMap.get("hra-exemption")!.compute({ basicDa: 600000, hraReceived: 240000, rentPaid: 216000, metro: true });
  assert.equal(hra.metrics[0].value, "₹1,56,000");

  const rgst = financeToolsMap.get("reverse-gst")!.compute({ inclusive: 11800, rate: "18" });
  assert.equal(rgst.metrics[0].value, "₹10,000.00");

  const be = businessCalcMap.get("break-even")!.compute({ fixed: 150000, price: 800, variable: 450 });
  assert.equal(be.metrics[0].value, "429 units");

  const att = educationCalcMap.get("attendance-calculator")!.compute({ attended: 42, total: 60, target: 75 });
  assert.equal(att.metrics[0].value, "70.00%");
  assert.ok(att.metrics[1].value.includes("12"));

  const gold = goldCalcMap.get("jewellery-price-bill")!.compute({ ratePerGram: 7400, weight: 10, makingMode: "pct", makingVal: 12, stoneCost: 0 });
  assert.equal(gold.metrics[0].value, "₹85,366");

  // 3. DocVerse PDF Extraction Engine + API Route (limits, rate limit, object-stream fallback)
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([400, 400]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  page.drawText("Live Preview PDF Extract OK", { x: 40, y: 300, size: 12, font });
  const objStreamBytes = await pdf.save({ useObjectStreams: true });
  const extracted = await extractSelectablePdfText(Buffer.from(objStreamBytes));
  assert.ok(extracted && extracted.text.includes("Live Preview PDF Extract OK"), "Object-stream PDF extraction failed");

  const form = new FormData();
  form.append("file", new File([Buffer.from(objStreamBytes)], "live.pdf", { type: "application/pdf" }));
  const apiRes = await pdfExtractPost(new Request("http://127.0.0.1/api/tools/pdf-extract", {
    method: "POST",
    headers: { "x-forwarded-for": "10.0.0.1" },
    body: form,
  }));
  assert.equal(apiRes.status, 200);
  const apiBody = await apiRes.json();
  assert.ok(apiBody.text.includes("Live Preview PDF Extract OK"));

  // Pre-buffering Content-Length check
  const bigRes = await pdfExtractPost(new Request("http://127.0.0.1/api/tools/pdf-extract", {
    method: "POST",
    headers: { "content-length": String(20 * 1024 * 1024), "x-forwarded-for": "10.0.0.2" },
  }));
  assert.equal(bigRes.status, 413);

  // Rate limit check (21st request from same IP)
  for (let i = 0; i < 20; i++) {
    const f = new FormData();
    f.append("file", new File(["bad"], "bad.pdf", { type: "application/pdf" }));
    await pdfExtractPost(new Request("http://127.0.0.1/api/tools/pdf-extract", {
      method: "POST",
      headers: { "x-forwarded-for": "10.0.0.99" },
      body: f,
    }));
  }
  const rateLimited = await pdfExtractPost(new Request("http://127.0.0.1/api/tools/pdf-extract", {
    method: "POST",
    headers: { "x-forwarded-for": "10.0.0.99" },
  }));
  assert.equal(rateLimited.status, 429);

  // 4. TOI Ingestion Licensing Guard
  const toiRes = await runToiNewsIngest({ force: true });
  assert.equal(toiRes.created, 0);
  assert.equal(toiRes.scanned, 0);

  // 5. DB Fixtures: Featured Creators (active vs banned), Continue Reading, Alerts, Enquiries
  const cat = await prisma.category.upsert({
    where: { slug: "money-qa" },
    create: { name: "Money QA", slug: "money-qa" },
    update: {},
  });
  const activeUser = await prisma.user.create({
    data: { email: `creator-${randomUUID()}@example.invalid`, username: `creator_${randomUUID().slice(0, 6)}`, name: "Active Creator", banned: false, role: "VERIFIED_CREATOR" },
  });
  const bannedUser = await prisma.user.create({
    data: { email: `banned-${randomUUID()}@example.invalid`, username: `banned_${randomUUID().slice(0, 6)}`, name: "Banned Creator", banned: true, role: "USER" },
  });
  const blog1 = await prisma.blog.create({
    data: {
      title: "QA Featured Guide", slug: `qa-guide-${randomUUID().slice(0, 6)}`,
      content: "Original verified guide text for homepage regression testing.", readingTime: 6,
      status: "PUBLISHED", publishedAt: new Date(), authorId: activeUser.id, categoryId: cat.id,
    },
  });
  await prisma.blog.create({
    data: {
      title: "Banned User Post", slug: `qa-banned-${randomUUID().slice(0, 6)}`,
      content: "Should not appear in Featured Creators.", readingTime: 5,
      status: "PUBLISHED", publishedAt: new Date(), authorId: bannedUser.id, categoryId: cat.id,
    },
  });
  await prisma.readingHistory.create({
    data: { userId: activeUser.id, blogId: blog1.id, progress: 45, secondsRead: 120 },
  });

  const featured = await getFeaturedCreatorsHybrid(100);
  assert.ok(featured.some((u) => u.username === activeUser.username), "Active creator missing from Featured Creators");
  assert.ok(!featured.some((u) => u.username === bannedUser.username), "Banned creator leaked into Featured Creators");

  // 6. Alert consent, confirmation, duplicate request and unsubscribe.
  const subEmail = `qa-${randomUUID().slice(0, 6)}@example.invalid`;
  const input = { topic: "job_alerts", email: subEmail, frequency: "weekly", preference: "SSC" } as const;
  const invalid = await alertSubscribePost(new Request("http://127.0.0.1/api/tools/alert-subscribe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, consent: false }),
  }));
  assert.equal(invalid.status, 400);
  const pending = await requestAlertConfirmation(input);
  assert.ok(pending);
  assert.equal((await listAlertSubscriptions()).some((entry) => entry.email === subEmail), false);
  assert.equal(await confirmAlertSubscription(pending.token), true);
  assert.equal(await confirmAlertSubscription(pending.token), false);
  assert.equal(await requestAlertConfirmation(input), null);
  const active = (await listAlertSubscriptions()).find((entry) => entry.email === subEmail);
  assert.ok(active?.active);
  const unsubRes = await alertUnsubscribePost(new Request("http://127.0.0.1/api/tools/alert-unsubscribe", {
    method: "POST",
    body: JSON.stringify({ token: active.unsubscribeToken }),
  }));
  assert.equal(unsubRes.status, 200);

  // 7. Business Enquiry Persistence & Admin Follow-up Update
  const enqRes = await enquiryPost(new Request("http://127.0.0.1/api/tools/business-enquiry", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.1.0.3" },
    body: JSON.stringify({ kind: "school_erp", institution: "QA Public School", contactName: "Principal", email: "principal@example.invalid", studentCount: "250-1000", consent: true }),
  }));
  assert.equal(enqRes.status, 200);
  const enqJson = await enqRes.json();
  const updatedEnq = await updateBusinessEnquiry(enqJson.referenceId, {
    status: "reviewed",
    followUpNotes: "Verified by QA admin",
    reviewedBy: activeUser.id,
  });
  assert.equal(updatedEnq, true);

  console.log("SIGNOFF VERIFY PASS: XIRR, worked formulas, PDF extract/limits/rate-limit, TOI guard, Featured Creators ban filter, Alerts dedupe/unsub, and Enquiries persistence all verified.");
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect().catch(() => {});
  process.exit(1);
});
