import assert from "node:assert/strict";
import { getUnifiedToolCatalog } from "../../lib/tools/catalog";
import { financeTools } from "../../lib/tools/finance-tools";
import { businessCalcMap } from "../../lib/tools/business-tools";
import { indiaCalcMap } from "../../lib/tools/india-tools";
import { lifestyleCalcMap } from "../../lib/tools/lifestyle-tools";
import { educationCalcMap } from "../../lib/tools/education-tools";
import type { CalcToolDef } from "../../lib/tools/verse-types";

function main() {
  const all = getUnifiedToolCatalog();
  const hubs = all.filter((e) => e.id.startsWith("hub-"));
  const tools = all.filter((e) => !e.id.startsWith("hub-"));

  assert.ok(tools.length >= 500, `Expected >= 500 non-hub tools, got ${tools.length}`);

  const seenPaths = new Set<string>();
  const seenIds = new Set<string>();
  for (const entry of all) {
    assert.ok(!seenPaths.has(entry.path), `Duplicate path in catalog: ${entry.path}`);
    assert.ok(!seenIds.has(entry.id), `Duplicate id in catalog: ${entry.id}`);
    seenPaths.add(entry.path);
    seenIds.add(entry.id);
    assert.ok(entry.name.trim().length > 0, `Empty name for ${entry.id}`);
    assert.ok(entry.description.trim().length > 0, `Empty description for ${entry.id}`);
  }

  const allCalcs: Array<{ hub: string; def: CalcToolDef }> = [
    ...financeTools.map((def) => ({ hub: "finance", def })),
    ...Array.from(businessCalcMap.values()).map((def) => ({ hub: "business", def })),
    ...Array.from(indiaCalcMap.values()).map((def) => ({ hub: "india", def })),
    ...Array.from(lifestyleCalcMap.values()).map((def) => ({ hub: "lifestyle", def })),
    ...Array.from(educationCalcMap.values()).map((def) => ({ hub: "education", def })),
  ];

  let testedCalcs = 0;
  for (const { hub, def } of allCalcs) {
    const defaults: Record<string, string | number | boolean> = {};
    for (const f of def.fields) {
      defaults[f.id] = f.defaultValue;
    }
    const result = def.compute(defaults);
    assert.ok(
      !result.error,
      `Calculator ${hub}/${def.slug} returned error on defaults: ${result.error}`
    );
    assert.ok(
      Array.isArray(result.metrics) && result.metrics.length >= 1,
      `Calculator ${hub}/${def.slug} produced no metrics`
    );
    for (const m of result.metrics) {
      const valStr = String(m.value);
      assert.ok(
        !valStr.includes("NaN") && !valStr.includes("Infinity"),
        `Calculator ${hub}/${def.slug} produced invalid metric "${m.label}": ${valStr}`
      );
    }
    testedCalcs++;
  }

  console.log(
    JSON.stringify(
      {
        status: "PASS",
        totalCatalog: all.length,
        hubs: hubs.length,
        nonHubTools: tools.length,
        uniquePaths: seenPaths.size,
        calculatorsTested: testedCalcs,
      },
      null,
      2
    )
  );
}

main();
