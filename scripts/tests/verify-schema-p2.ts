import assert from "node:assert/strict";
import { organizationJsonLd, websiteJsonLd, siteNavigationJsonLd, platformModulesJsonLd } from "../../lib/seo";
import { TOP_50_HINDI_TOOLS } from "../../lib/tools/hindi-top50";
import { getUnifiedToolCatalog } from "../../lib/tools/catalog";

function main() {
  const org = organizationJsonLd();
  assert.equal(org["@type"], "Organization");
  assert.ok(typeof org.url === "string" && org.url.startsWith("http"));

  const site = websiteJsonLd();
  assert.equal(site["@type"], "WebSite");
  assert.ok(site.potentialAction?.["@type"] === "SearchAction");

  const nav = siteNavigationJsonLd();
  assert.ok(nav);

  const modules = platformModulesJsonLd();
  assert.ok(modules);

  const catalogPaths = new Set(getUnifiedToolCatalog().map((c) => c.path));
  assert.ok(TOP_50_HINDI_TOOLS.length >= 30, `Expected >= 30 curated Hindi tools, got ${TOP_50_HINDI_TOOLS.length}`);
  for (const item of TOP_50_HINDI_TOOLS) {
    assert.ok(item.titleHi.length > 5 && /[\u0900-\u097F]/.test(item.titleHi), `Missing Devanagari title for ${item.path}`);
    assert.ok(item.descriptionHi.length > 10, `Missing Hindi description for ${item.path}`);
    const isHubOrStatic = ["/gold-rate-today", "/silver-rate-today", "/today", "/sarkari-tracker"].includes(item.path);
    if (!isHubOrStatic) {
      assert.ok(catalogPaths.has(item.path), `Hindi top-50 path not found in catalog: ${item.path}`);
    }
  }

  console.log(
    JSON.stringify(
      {
        status: "PASS",
        schemasVerified: ["Organization", "WebSite+SearchAction", "SiteNavigation", "PlatformModules"],
        curatedHindiToolsVerified: TOP_50_HINDI_TOOLS.length,
      },
      null,
      2
    )
  );
}

main();
