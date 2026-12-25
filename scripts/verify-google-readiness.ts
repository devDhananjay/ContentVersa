/**
 * Verifies live Google Search / Publisher Center readiness on https://contentverse.co.in
 */
import assert from "node:assert/strict";

const BASE = process.argv[2] || "https://contentverse.co.in";

const PRIORITY_PAGES = [
  "/",
  "/today",
  "/gold-rate-today",
  "/silver-rate-today",
  "/sarkari-tracker",
  "/news",
  "/tools/docverse/compress-image-20kb",
  "/tools/finance/hra-rent-receipt-generator",
  "/tools/business/upi-qr-payment-link-calc",
];

async function main() {
  for (const p of PRIORITY_PAGES) {
    const url = `${BASE}${p}`;
    const res = await fetch(url, { redirect: "follow" });
    assert.equal(res.status, 200, `${url} returned ${res.status}`);
    const html = await res.text();
    assert.ok(/<title>[^<]+<\/title>/i.test(html), `${url} missing <title>`);
    assert.ok(/<meta[^>]+name="description"/i.test(html), `${url} missing meta description`);
    assert.ok(/<link[^>]+rel="canonical"/i.test(html), `${url} missing canonical`);
    assert.ok(/max-image-preview:\s*large/i.test(html), `${url} missing max-image-preview:large`);
    console.log("PAGE OK:", url);
  }

  for (const feed of ["/robots.txt", "/sitemap-index.xml", "/news-feed.xml"]) {
    const url = `${BASE}${feed}`;
    const res = await fetch(url);
    assert.equal(res.status, 200, `${url} returned ${res.status}`);
    console.log("FEED OK:", url);
  }

  console.log("ALL_GOOGLE_READINESS_CHECKS_PASSED");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
