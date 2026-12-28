import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";

export async function checkProductionToolAds(origin) {
  const routes = [
    ["/tools/emi-calculator", true],
    ["/tools/finance/rent-vs-buy", true],
    ["/tools/docverse/aadhaar-masking", true],
    ["/tools/education/school-erp-enquiry", true],
    ["/tools/docverse/redact-image", false],
  ];
  for (const [path, eligible] of routes) {
    const response = await fetch(new URL(path, origin), { signal: AbortSignal.timeout(15_000) });
    assert.equal(response.status, 200, `${path} must render during ad verification`);
    const html = await response.text();
    const placements = [...html.matchAll(/<aside\b[^>]*\bdata-cv-ad-zone="([^"]+)"/g)].map((match) => match[1]);
    if (eligible) {
      assert.match(html, /pagead\/js\/adsbygoogle\.js\?client=ca-pub-\d+/, `${path} needs a publisher ID`);
      assert.deepEqual(placements.sort(), ["band", "band", "inline-display", "mrec", "multiplex", "rail"],
        `${path} must include the five responsive tool placements and the mobile alternative`);
      assert.match(html, /data-cv-ad-placement="tool-mobile-[^"]+"/, `${path} needs a mobile placement`);
    } else {
      assert.deepEqual(placements, [], `${path} is excluded from ads`);
    }
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  await checkProductionToolAds(process.argv[2] || "https://contentverse.co.in");
  console.log("Tool ad placements verified.");
}
