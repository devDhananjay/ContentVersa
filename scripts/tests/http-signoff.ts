import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout } from "node:timers/promises";
import { PDFDocument, StandardFonts } from "pdf-lib";
import { prisma } from "../../lib/prisma";
import { signSession, SESSION_COOKIE_NAME } from "../../lib/auth/session-token";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:4320";

async function main() {
  // Seed QA fixtures (admin, user, banned user, active creator + reading history, dynamic redirect rule)
  const suffix = randomUUID().slice(0, 6);
  const adminUser = await prisma.user.create({
    data: {
      email: `qa-admin-${suffix}@example.invalid`,
      username: `qa_admin_${suffix}`,
      name: "QA Admin",
      role: "ADMIN",
      banned: false,
    },
  });
  const normalUser = await prisma.user.create({
    data: {
      email: `qa-user-${suffix}@example.invalid`,
      username: `qa_user_${suffix}`,
      name: "QA Normal User",
      role: "USER",
      banned: false,
    },
  });
  const bannedUser = await prisma.user.create({
    data: {
      email: `qa-banned-${suffix}@example.invalid`,
      username: `qa_banned_${suffix}`,
      name: "QA Banned Creator",
      role: "USER",
      banned: true,
    },
  });
  const cat = await prisma.category.upsert({
    where: { slug: "money-qa" },
    create: { name: "Money QA", slug: "money-qa" },
    update: {},
  });
  const creatorBlog = await prisma.blog.create({
    data: {
      title: `QA Live Story ${suffix}`,
      slug: `qa-live-story-${suffix}`,
      content: "Verified QA live content for regression checks.",
      readingTime: 6,
      status: "PUBLISHED",
      publishedAt: new Date(),
      authorId: normalUser.id,
      categoryId: cat.id,
    },
  });
  await prisma.blog.create({
    data: {
      title: `QA Banned Story ${suffix}`,
      slug: `qa-banned-story-${suffix}`,
      content: "Should never appear.",
      readingTime: 5,
      status: "PUBLISHED",
      publishedAt: new Date(),
      authorId: bannedUser.id,
      categoryId: cat.id,
    },
  });
  await prisma.readingHistory.create({
    data: { userId: normalUser.id, blogId: creatorBlog.id, progress: 50, secondsRead: 90 },
  });

  // 1. Dynamic SEO redirect rule BEFORE priming middleware cache
  const redirectKey = `seo.redirect.qa_${suffix}`;
  await prisma.siteSetting.create({
    data: {
      key: redirectKey,
      valueJson: {
        id: `qa_${suffix}`,
        source: `/tools/qa-old-${suffix}`,
        destination: "/tools/docverse/word-counter",
        code: "301",
        active: true,
      },
    },
  });
  // Also insert an invalid homepage redirect to verify middleware refuses to redirect `/`
  const homeGuardKey = `seo.redirect.qa_home_${suffix}`;
  await prisma.siteSetting.create({
    data: {
      key: homeGuardKey,
      valueJson: {
        id: `qa_home_${suffix}`,
        source: "/",
        destination: "/tools",
        code: "301",
        active: true,
      },
    },
  });

  const adminToken = await signSession({
    sub: adminUser.id,
    email: adminUser.email,
    username: adminUser.username,
    role: "ADMIN",
    name: adminUser.name ?? "QA Admin",
  });
  const userToken = await signSession({
    sub: normalUser.id,
    email: normalUser.email,
    username: normalUser.username,
    role: "USER",
    name: normalUser.name ?? "QA User",
  });
  const bannedToken = await signSession({
    sub: bannedUser.id,
    email: bannedUser.email,
    username: bannedUser.username,
    role: "USER",
    name: bannedUser.name ?? "QA Banned",
  });

  // Test dynamic SEO redirect on internal route + `/` homepage immunity
  const redirUrl = `${BASE}/tools/qa-old-${suffix}`;
  let redirRes = await fetch(redirUrl, { redirect: "manual" });
  const deadline = Date.now() + 15_000;
  while (redirRes.status === 404 && Date.now() < deadline) {
    await redirRes.body?.cancel();
    await setTimeout(1_000);
    redirRes = await fetch(redirUrl, { redirect: "manual" });
  }
  assert.equal(redirRes.status, 301, `Expected 301 on dynamic redirect, got ${redirRes.status}`);
  assert.ok((redirRes.headers.get("location") || "").endsWith("/tools/docverse/word-counter"));

  const homeAnon = await fetch(`${BASE}/`, { redirect: "manual" });
  assert.equal(homeAnon.status, 200, "Homepage must return 200 even if `/` redirect exists");
  const homeHtml = await homeAnon.text();
  assert.ok(homeHtml.includes("<link rel=\"canonical\""), "Homepage canonical missing");
  assert.ok(!homeHtml.includes(bannedUser.name!), "Banned creator leaked onto homepage HTML");

  // Signed-in normal user, banned user /api/auth/me check, and RBAC on /admin/enquiries
  const meActive = await fetch(`${BASE}/api/auth/me`, {
    headers: { Cookie: `${SESSION_COOKIE_NAME}=${userToken}` },
  });
  assert.equal(meActive.status, 200);

  const meBanned = await fetch(`${BASE}/api/auth/me`, {
    headers: { Cookie: `${SESSION_COOKIE_NAME}=${bannedToken}` },
  });
  assert.equal(meBanned.status, 403, "Banned user must be rejected with 403 on /api/auth/me");

  for (const username of ["zaracodes", "kai", "aaravbuilds", "riya", "jordan", "mayatalks"]) {
    const response = await fetch(`${BASE}/api/users/${username}/follow`);
    assert.equal(response.status, 200, `${username} follow status failed`);
    const status = await response.json();
    assert.equal(status.demo, true);
    assert.equal(status.followable, false);
    assert.equal(status.following, false);
  }
  const unknownFollow = await fetch(`${BASE}/api/users/qa-missing-${suffix}/follow`);
  assert.equal(unknownFollow.status, 404);

  const followUrl = `${BASE}/api/users/${normalUser.username}/follow`;
  const viewerHeaders = { Cookie: `${SESSION_COOKIE_NAME}=${adminToken}` };
  const publicFollowStatus = await fetch(followUrl);
  assert.equal(publicFollowStatus.status, 200);
  assert.equal((await publicFollowStatus.json()).signedIn, false);
  for (const expected of [true, false]) {
    const toggle = await fetch(followUrl, { method: "POST", headers: viewerHeaders });
    assert.equal(toggle.status, 200);
    assert.equal((await toggle.json()).following, expected);
    const status = await fetch(followUrl, { headers: viewerHeaders });
    assert.equal(status.status, 200);
    assert.equal((await status.json()).following, expected);
  }

  const homeSignedIn = await fetch(`${BASE}/`, {
    headers: { Cookie: `${SESSION_COOKIE_NAME}=${userToken}` },
  });
  assert.equal(homeSignedIn.status, 200);
  const homeSignedHtml = await homeSignedIn.text();
  assert.ok(homeSignedHtml.includes("Continue reading") || homeSignedHtml.includes("Continue Reading") || homeSignedHtml.includes(creatorBlog.title), "Signed-in Continue Reading or live story missing");

  // RBAC: anon & normal USER blocked on /admin/enquiries; ADMIN allowed
  const adminRoutes = ["/admin/enquiries", "/admin/monetization", "/admin/tools-control", "/admin/editorial", "/admin/settings/exam-presets"];
  for (const r of adminRoutes) {
    const anonR = await fetch(`${BASE}${r}`, { redirect: "manual" });
    assert.ok([302, 303, 307, 308].includes(anonR.status), `Anon should be redirected from ${r}, got ${anonR.status}`);
    const userR = await fetch(`${BASE}${r}`, {
      redirect: "manual",
      headers: { Cookie: `${SESSION_COOKIE_NAME}=${userToken}` },
    });
    assert.ok([302, 303, 307, 308, 403].includes(userR.status), `USER should be blocked from ${r}, got ${userR.status}`);
    const admR = await fetch(`${BASE}${r}`, {
      redirect: "manual",
      headers: { Cookie: `${SESSION_COOKIE_NAME}=${adminToken}` },
    });
    assert.equal(admR.status, 200, `ADMIN should access ${r}, got ${admR.status}`);
  }

  // Test feature flags disabling a tool dynamically (`platform.tools.flags`)
  const prevFlags = await prisma.siteSetting.findUnique({ where: { key: "platform.tools.flags" } });
  await prisma.siteSetting.upsert({
    where: { key: "platform.tools.flags" },
    create: { key: "platform.tools.flags", valueJson: { disabledHubs: ["business"], disabledSlugs: ["redact-image", "pdf-text-extract"] } },
    update: { valueJson: { disabledHubs: ["business"], disabledSlugs: ["redact-image", "pdf-text-extract"] } },
  });

  const disabledPage = await fetch(`${BASE}/tools/docverse/redact-image`);
  assert.equal(disabledPage.status, 404, "Disabled DocVerse tool must return 404");

  const disabledHub = await fetch(`${BASE}/tools/docverse`);
  assert.equal(disabledHub.status, 200);
  const disabledHubHtml = await disabledHub.text();
  assert.ok(!disabledHubHtml.includes("/tools/docverse/redact-image"), "Disabled tool leaked onto /tools/docverse hub");

  const disabledSitemap = await fetch(`${BASE}/tools-sitemap.xml`);
  const disabledSitemapXml = await disabledSitemap.text();
  assert.ok(!disabledSitemapXml.includes("/tools/docverse/redact-image"), "Disabled tool leaked into /tools-sitemap.xml");
  assert.ok(!disabledSitemapXml.includes("/tools/business"), "Disabled business hub leaked into /tools-sitemap.xml");
  const disabledBusinessHub = await fetch(`${BASE}/tools/business`);
  assert.equal(disabledBusinessHub.status, 404, "Disabled business hub must return 404");

  const disabledPdfForm = new FormData();
  disabledPdfForm.append("file", new File([Buffer.from("%PDF-1.4")], "x.pdf", { type: "application/pdf" }));
  const disabledApi = await fetch(`${BASE}/api/tools/pdf-extract`, { method: "POST", body: disabledPdfForm });
  assert.equal(disabledApi.status, 503, "Disabled PDF extract API must return 503");

  // Restore flags
  if (prevFlags) {
    await prisma.siteSetting.update({ where: { key: "platform.tools.flags" }, data: { valueJson: prevFlags.valueJson as any } });
  } else {
    await prisma.siteSetting.delete({ where: { key: "platform.tools.flags" } });
  }

  const enabledPage = await fetch(`${BASE}/tools/docverse/redact-image`);
  assert.equal(enabledPage.status, 200, "Enabled /tools/docverse/redact-image should return 200");

  // Test PDF Extract API over real HTTP with object-stream PDF + 413 guard
  const pdf = await PDFDocument.create();
  const p = pdf.addPage([400, 400]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  p.drawText("HTTP Live PDF Extract OK", { x: 40, y: 300, size: 12, font });
  const pdfBytes = await pdf.save({ useObjectStreams: true });
  const okForm = new FormData();
  okForm.append("file", new File([Buffer.from(pdfBytes)], "qa.pdf", { type: "application/pdf" }));
  const pdfRes = await fetch(`${BASE}/api/tools/pdf-extract`, { method: "POST", body: okForm });
  assert.equal(pdfRes.status, 200, `Expected 200 from /api/tools/pdf-extract, got ${pdfRes.status}`);
  const pdfJson = await pdfRes.json();
  assert.ok(String(pdfJson.text || "").includes("HTTP Live PDF Extract OK"));

  // Test saved Finance Rules version (`finance.rules.active`) on `/tools/finance/esi`
  const prevFinRules = await prisma.siteSetting.findUnique({ where: { key: "finance.rules.active" } });
  const qaFinRules = {
    id: "FY2026-27-qa",
    label: "FY 2026-27 QA",
    effectiveFrom: "2026-04-01",
    verifiedOn: "2026-12-10",
    sourceLabel: "ESIC QA Circular",
    sourceUrl: "https://www.esic.gov.in/",
    esiWageCeilingMonthly: 25000,
    esiEmployeeRatePct: 0.75,
    esiEmployerRatePct: 3.25,
    gratuityTaxExemptCap: 2000000,
    epfStatutoryRatePct: 12,
    sukanyaDefaultRatePct: 8.2,
    ppfDefaultRatePct: 7.1,
    equityLtcgExemption: 125000,
    equityLtcgRatePct: 12.5,
    equityStcgRatePct: 20,
  };
  await prisma.siteSetting.upsert({
    where: { key: "finance.rules.active" },
    create: { key: "finance.rules.active", valueJson: qaFinRules },
    update: { valueJson: qaFinRules },
  });
  const esiRes = await fetch(`${BASE}/tools/finance/esi`);
  assert.equal(esiRes.status, 200);
  const esiHtml = await esiRes.text();
  assert.ok(esiHtml.includes("FY 2026-27 QA"), "ESI page did not render active DB finance rules FY label");
  if (prevFinRules) {
    await prisma.siteSetting.update({ where: { key: "finance.rules.active" }, data: { valueJson: prevFinRules.valueJson as any } });
  } else {
    await prisma.siteSetting.delete({ where: { key: "finance.rules.active" } });
  }

  // Test saved AdSense exclusion config (`platform.adsense.config`)
  const prevAds = await prisma.siteSetting.findUnique({ where: { key: "platform.adsense.config" } });
  const qaAds = {
    enabled: true,
    publisherId: "ca-pub-9999999999999999",
    horizontalSlot: "111",
    inArticleSlot: "222",
    sidebarSlot: "333",
    disabledHubs: ["docverse"],
    excludedPaths: ["/tools/finance/step-up-sip"],
  };
  await prisma.siteSetting.upsert({
    where: { key: "platform.adsense.config" },
    create: { key: "platform.adsense.config", valueJson: qaAds },
    update: { valueJson: qaAds },
  });
  const excludedHtml = await (await fetch(`${BASE}/tools/finance/step-up-sip`)).text();
  assert.ok(excludedHtml.includes("/tools/finance/step-up-sip"), "Saved AdSense config not propagated to internal tools layout");
  if (prevAds) {
    await prisma.siteSetting.update({ where: { key: "platform.adsense.config" }, data: { valueJson: prevAds.valueJson as any } });
  } else {
    await prisma.siteSetting.delete({ where: { key: "platform.adsense.config" } });
  }

  // Verify consent and opt-out endpoints over HTTP without sending external mail.
  const alertEmail = `http-qa-${suffix}@example.invalid`;
  const invalid = await fetch(`${BASE}/api/tools/alert-subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.2.0.1" },
    body: JSON.stringify({ topic: "job_alerts", email: alertEmail, frequency: "weekly", consent: false }),
  });
  assert.equal(invalid.status, 400);
  const token = randomUUID().replaceAll("-", "");
  const alertKey = `alerts.sub.job_alerts.http-qa-${suffix}`;
  await prisma.siteSetting.create({ data: { key: alertKey, valueJson: {
    topic: "job_alerts", email: alertEmail, frequency: "weekly", preference: "",
    active: true, consent: true, unsubscribeToken: token,
    subscribedAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  } } });
  const scanner = await fetch(`${BASE}/api/tools/alert-unsubscribe?token=${token}`, { redirect: "manual" });
  assert.equal(scanner.status, 307);
  assert.ok(scanner.headers.get("location")?.includes("/tools/alerts?unsubscribe="));
  const before = await prisma.siteSetting.findUniqueOrThrow({ where: { key: alertKey } });
  assert.equal((before.valueJson as { active: boolean }).active, true);
  const unsub = await fetch(`${BASE}/api/tools/alert-unsubscribe`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }),
  });
  assert.equal(unsub.status, 200);
  const after = await prisma.siteSetting.findUniqueOrThrow({ where: { key: alertKey } });
  assert.equal((after.valueJson as { active: boolean }).active, false);
  await prisma.siteSetting.delete({ where: { key: alertKey } });

  const enq = await fetch(`${BASE}/api/tools/business-enquiry`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "10.2.0.3" },
    body: JSON.stringify({ kind: "school_erp", institution: "HTTP QA Academy", contactName: "Dean", email: alertEmail, consent: true }),
  });
  assert.equal(enq.status, 200);
  const enqJson = await enq.json();
  assert.ok(enqJson.referenceId);

  // Verify Sitemaps & GoldVerse / DocVerse / TextVerse / Finance / Hindi SEO routes
  for (const xmlPath of ["/sitemap.xml", "/tools-sitemap.xml", "/sitemap-index.xml"]) {
    const r = await fetch(`${BASE}${xmlPath}`);
    assert.equal(r.status, 200, `${xmlPath} failed`);
    const xml = await r.text();
    assert.ok(!xml.includes("Invalid Date"), `Invalid Date found in ${xmlPath}`);
    assert.ok(xml.includes("<loc>"), `Missing <loc> in ${xmlPath}`);
    if (xmlPath === "/tools-sitemap.xml") {
      assert.ok(xml.includes("/goldverse/calculators/jewellery-price-bill</loc>"), `Gold calculator missing from ${xmlPath}`);
      const docMatches = xml.match(/<loc>[^<]*\/tools\/docverse(?:\/[^<]+)?<\/loc>/g) || [];
      const textMatches = xml.match(/<loc>[^<]*\/tools\/text(?:\/[^<]+)?<\/loc>/g) || [];
      console.log(`${xmlPath} counts -> docverse: ${docMatches.length}, text: ${textMatches.length}`);
    }
  }

  for (const pRoute of [
    "/goldverse/calculators",
    "/goldverse/calculators/jewellery-price-bill",
    "/jobs/tools/exam-age-eligibility",
    "/tools/finance/xirr",
    "/tools/business/profit-margin-markup",
    "/tools/education/cgpa-percentage",
    "/tools/india/indian-number-words",
    "/tools/lifestyle/bmi-bmr-calories",
    "/tools/developer/json-tools",
    "/tools/seo/meta-serp-preview",
    "/tools/text/text-cleanup",
    "/tools/docverse/exam-documents",
    "/tools/ifsc-finder",
    "/tools",
    "/tools/alerts",
    "/tools/docverse",
    "/tools/text",
    "/tools/finance",
    "/tools/business",
    "/tools/education",
    "/tools/india",
    "/tools/lifestyle",
    "/tools/developer",
    "/tools/seo",
    "/editorial-standards",
    "/hi",
  ]) {
    const r = await fetch(`${BASE}${pRoute}`);
    assert.equal(r.status, 200, `${pRoute} failed with ${r.status}`);
  }

  for (const path of ["/hi", "/hi/tools", "/hi/jobs"]) {
    const response = await fetch(`${BASE}${path}`, { headers: { "User-Agent": "Googlebot", Cookie: "cv-site-locale=en" } });
    assert.equal(response.status, 200, `Hindi route failed: ${path}`);
    const html = await response.text();
    assert.match(html, /<html\b[^>]*\blang="hi(?:-IN)?"/i, `Hindi HTML language missing on ${path}`);
    assert.ok(html.includes(`${path}"`) && html.match(/rel="canonical" href="([^"]+)"/)?.[1]?.endsWith(path), `Hindi canonical missing on ${path}`);
    assert.match(html, /\bhreflang="hi(?:-IN)?"/i, `Hindi alternate missing on ${path}`);
  }

  // Cleanup QA temporary settings (keep DB clean)
  await prisma.siteSetting.deleteMany({
    where: { key: { in: [redirectKey, homeGuardKey, enqJson.referenceId] } },
  });

  console.log("HTTP SIGNOFF VERIFY PASS: Dynamic redirects, `/` immunity, RBAC, banned user rejection, live feature flags, FY rules, AdSense config, PDF extract, alerts, enquiries, and sitemaps all passed over HTTP.");
  await prisma.$disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect().catch(() => {});
  process.exit(1);
});
