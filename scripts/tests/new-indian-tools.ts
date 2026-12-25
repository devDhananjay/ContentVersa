import assert from "node:assert/strict";
import { financeToolsMap } from "../../lib/tools/finance-tools";
import { indiaCalcMap } from "../../lib/tools/india-tools";
import { lifestyleCalcMap } from "../../lib/tools/lifestyle-tools";
import { educationCalcMap } from "../../lib/tools/education-tools";
import { getUnifiedToolCatalog } from "../../lib/tools/catalog";

const newSlugs = [
  ["finance", "elss-tax-saving"],
  ["finance", "kvp-nsc-calculator"],
  ["finance", "atal-pension-yojana"],
  ["finance", "pay-commission-salary"],
  ["finance", "cibil-loan-impact"],
  ["india", "regional-land-units"],
  ["india", "fastag-toll-estimator"],
  ["india", "speed-post-courier-estimator"],
  ["india", "dd-cheque-charges"],
  ["lifestyle", "home-renovation-estimator"],
  ["lifestyle", "ac-inverter-backup"],
  ["lifestyle", "pregnancy-due-date"],
  ["education", "exam-rank-percentile"],
] as const;

const catalog = getUnifiedToolCatalog();

for (const [hub, slug] of newSlugs) {
  const map =
    hub === "finance"
      ? financeToolsMap
      : hub === "india"
        ? indiaCalcMap
        : hub === "lifestyle"
          ? lifestyleCalcMap
          : educationCalcMap;
  const tool = map.get(slug);
  assert.ok(tool, `Missing tool ${hub}/${slug}`);
  const defaults = Object.fromEntries(tool.fields.map((f) => [f.id, f.defaultValue]));
  const out = tool.compute(defaults);
  assert.ok(!out.error, `Unexpected error on defaults for ${slug}: ${out.error}`);
  assert.ok(out.metrics.length >= 2, `Expected metrics for ${slug}`);

  const catalogEntry = catalog.find((e) => e.slug === slug);
  assert.ok(catalogEntry, `Missing catalog entry for ${slug}`);
}

// Specific accuracy & boundary checks
const elssInvalid = financeToolsMap.get("elss-tax-saving")!.compute({ investment: 0, slab: "30", years: 5, rate: 12 });
assert.ok(elssInvalid.error, "ELSS should error on zero investment");

const apyInvalid = financeToolsMap.get("atal-pension-yojana")!.compute({ age: 45, pension: "5000" });
assert.ok(apyInvalid.error, "APY should reject age > 40");

const rankInvalid = educationCalcMap.get("exam-rank-percentile")!.compute({ percentile: 105, candidates: 100000 });
assert.ok(rankInvalid.error, "Percentile > 100 should error");

const rankValid = educationCalcMap.get("exam-rank-percentile")!.compute({ percentile: 99, candidates: 100000 });
assert.equal(rankValid.metrics[0].value, "#1,001");

const gstLand = indiaCalcMap.get("regional-land-units")!.compute({ value: 2, unit: "kanal" });
assert.ok(gstLand.metrics[0].value.includes("10,890"), `Expected 10,890 sq ft for 2 kanal, got ${gstLand.metrics[0].value}`);

console.log(`Passed unit, boundary, and catalog checks for all ${newSlugs.length} new Indian daily-use tools.`);
