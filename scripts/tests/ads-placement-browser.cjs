const assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

const origin = new URL(process.env.QA_ORIGIN || "http://127.0.0.1:3087");
const samples = [
  ["/tools/emi-calculator", 5],
  ["/tools/finance/rent-vs-buy", 5],
  ["/tools/docverse/compress-image-20kb", 5],
  ["/tools/text/voice-to-text", 5],
  ["/tools/locations/delhi/hospitals", 5],
  ["/tools/resume-maker", 5],
  ["/shaadiverse", 5],
  ["/tools/docverse/aadhaar-masking", 5],
  ["/tools/education/school-erp-enquiry", 5],
  ["/tools/docverse/redact-image", 0],
];

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  });
  try {
    const context = await browser.newContext({ serviceWorkers: "block" });
    await context.route("**/*", (route) => {
      const url = new URL(route.request().url());
      const resource = route.request().resourceType();
      return url.origin === origin.origin && !url.pathname.startsWith("/api/") &&
        !["image", "font", "media"].includes(resource)
        ? route.continue()
        : route.abort();
    });
    const page = await context.newPage();
    for (const [path, expected] of samples) {
      const response = await page.goto(new URL(path, origin).href, { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, path);
      const slots = page.locator('aside[data-cv-ad-zone]:visible');
      if (expected) await page.locator('[data-cv-ad-zone="multiplex"]').waitFor();

      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        const placements = await slots.evaluateAll((nodes) => nodes.map((node) => node.dataset.cvAdZone));
        assert.equal(placements.length, expected, `${path} at ${width}px: ${placements.join(", ")}`);
        if (expected && width === 320) {
          for (const slot of await slots.all()) {
            await slot.scrollIntoViewIfNeeded();
            await slot.locator('ins.adsbygoogle[data-ad-client][data-ad-slot]').waitFor();
          }
        }
      }
      console.log(`Verified ${path} at desktop, mobile and 320px widths`);
    }
  } finally {
    await browser.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
