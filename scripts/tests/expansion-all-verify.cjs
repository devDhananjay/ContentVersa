const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = process.cwd();

function read(rel) {
  return fs.readFileSync(path.join(root, rel), "utf8");
}

// 1. Verify legacy 40-tool registry count is preserved (homepage requirement)
const registryText = read("lib/tools/registry.ts");
const legacySlugs = [...registryText.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
assert.equal(legacySlugs.length, 40, `Expected 40 legacy tools, found ${legacySlugs.length}`);

// 2. Verify zero duplicate URLs across directoryTools & all new tool registries
const docverseSlugs = [...read("lib/tools/docverse.ts").matchAll(/^\s+"([^"]+)":\s+\{/gm)].map((m) => `/tools/docverse/${m[1]}`);
const textverseSlugs = [...read("lib/tools/textverse.ts").matchAll(/^\s+"([^"]+)":\s+\{/gm)].map((m) => `/tools/text/${m[1]}`);
const extractSlugs = (file, prefix) =>
  [...read(file).matchAll(/slug:\s*"([^"]+)"/g)].map((m) => `${prefix}/${m[1]}`);

const allPaths = [
  ...legacySlugs.map((s) => `/tools/${s}`),
  ...docverseSlugs,
  ...textverseSlugs,
  ...extractSlugs("lib/tools/finance-tools.ts", "/tools/finance"),
  ...extractSlugs("lib/tools/business-tools.ts", "/tools/business"),
  ...extractSlugs("lib/tools/education-tools.ts", "/tools/education"),
  ...extractSlugs("lib/tools/india-tools.ts", "/tools/india"),
  ...extractSlugs("lib/tools/job-tools.ts", "/jobs/tools"),
  ...extractSlugs("lib/tools/developer-tools.ts", "/tools/developer"),
  ...extractSlugs("lib/tools/seo-tools.ts", "/tools/seo"),
  ...extractSlugs("lib/tools/lifestyle-tools.ts", "/tools/lifestyle"),
  ...extractSlugs("lib/tools/gold-tools.ts", "/goldverse/calculators"),
];

const uniquePaths = new Set(allPaths);
assert.equal(uniquePaths.size, allPaths.length, "Duplicate tool paths detected!");

// 3. Verify all required expansion routes exist
const requiredFiles = [
  "app/tools/docverse/page.tsx",
  "app/tools/pdf/page.tsx",
  "app/tools/image/page.tsx",
  "app/tools/text/page.tsx",
  "app/tools/finance/page.tsx",
  "app/tools/business/page.tsx",
  "app/tools/education/page.tsx",
  "app/tools/india/page.tsx",
  "app/jobs/tools/page.tsx",
  "app/tools/developer/page.tsx",
  "app/tools/seo/page.tsx",
  "app/tools/lifestyle/page.tsx",
  "app/goldverse/calculators/page.tsx",
  "app/editorial-standards/page.tsx",
  "app/tools/alerts/page.tsx",
  "app/api/tools/alert-subscribe/route.ts",
  "app/api/tools/business-enquiry/route.ts",
  "app/api/tools/pdf-extract/route.ts",
  "app/tools-sitemap.xml/route.ts",
  "app/sitemap-index.xml/route.ts",
  "app/admin/editorial/page.tsx",
  "app/admin/monetization/page.tsx",
  "app/admin/profitability/page.tsx",
  "app/admin/tools-control/page.tsx",
  "app/documentverse/page.tsx",
  "app/dailyverse/page.tsx",
  "app/examverse/page.tsx",
  "app/languageverse/page.tsx",
  "app/salaryverse/page.tsx",
  "app/businessverse/page.tsx",
  "app/gameverse/page.tsx",
  "app/yojanaverse/page.tsx",
  "app/travelverse/page.tsx",
  "app/cyberverse/page.tsx",
];

for (const rel of requiredFiles) {
  assert.ok(fs.existsSync(path.join(root, rel)), `Missing required route/file: ${rel}`);
}

console.log(`PASS: ${legacySlugs.length} legacy tools preserved, ${allPaths.length} unique tool URLs verified, ${requiredFiles.length} hub/admin routes present.`);
