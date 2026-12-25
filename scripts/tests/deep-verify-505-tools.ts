import assert from "node:assert/strict";
import { getUnifiedToolCatalog } from "../../lib/tools/catalog";
import { financeTools, financeToolsMap } from "../../lib/tools/finance-tools";
import { businessCalcMap } from "../../lib/tools/business-tools";
import { indiaCalcMap } from "../../lib/tools/india-tools";
import { lifestyleCalcMap } from "../../lib/tools/lifestyle-tools";
import { educationCalcMap } from "../../lib/tools/education-tools";
import type { CalcToolDef } from "../../lib/tools/verse-types";

function buildBaseInputs(def: CalcToolDef): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const f of def.fields) {
    out[f.id] = f.defaultValue;
  }
  return out;
}

const failures: string[] = [];

function check(cond: boolean, msg: string) {
  if (!cond) failures.push(msg);
}

function assertValidResult(hub: string, slug: string, scenario: string, res: ReturnType<CalcToolDef["compute"]>) {
  if (!res || typeof res !== "object") {
    failures.push(`${hub}/${slug} [${scenario}]: compute returned non-object`);
    return;
  }
  if (res.error) return;
  if (!Array.isArray(res.metrics) || res.metrics.length < 1) {
    failures.push(`${hub}/${slug} [${scenario}]: expected >= 1 metric when no error`);
    return;
  }
  for (const m of res.metrics) {
    check(typeof m.label === "string" && m.label.trim().length > 0, `${hub}/${slug} [${scenario}]: empty metric label`);
    const v = String(m.value);
    check(v.length > 0, `${hub}/${slug} [${scenario}]: empty metric value for "${m.label}"`);
    check(!v.includes("NaN"), `${hub}/${slug} [${scenario}]: NaN in "${m.label}": ${v}`);
    check(!v.includes("Infinity"), `${hub}/${slug} [${scenario}]: Infinity in "${m.label}": ${v}`);
    check(!v.includes("undefined"), `${hub}/${slug} [${scenario}]: undefined in "${m.label}": ${v}`);
  }
}

function main() {
  const catalog = getUnifiedToolCatalog();
  const catalogByPath = new Map(catalog.map((c) => [c.path, c]));

  const hubEntries: Array<{ hub: string; pathPrefix: string; tools: CalcToolDef[]; map: Map<string, CalcToolDef> }> = [
    { hub: "finance", pathPrefix: "/tools/finance", tools: financeTools, map: financeToolsMap },
    { hub: "business", pathPrefix: "/tools/business", tools: Array.from(businessCalcMap.values()), map: businessCalcMap },
    { hub: "india", pathPrefix: "/tools/india", tools: Array.from(indiaCalcMap.values()), map: indiaCalcMap },
    { hub: "lifestyle", pathPrefix: "/tools/lifestyle", tools: Array.from(lifestyleCalcMap.values()), map: lifestyleCalcMap },
    { hub: "education", pathPrefix: "/tools/education", tools: Array.from(educationCalcMap.values()), map: educationCalcMap },
  ];

  let totalTools = 0;
  let totalScenarios = 0;

  for (const { hub, pathPrefix, tools, map } of hubEntries) {
    for (const def of tools) {
      totalTools++;

      // 1. Metadata & screen wiring checks
      assert.ok(def.title.trim().length >= 3, `${hub}/${def.slug}: missing/short title`);
      assert.ok(def.description.trim().length >= 10, `${hub}/${def.slug}: missing/short description`);
      assert.ok(Array.isArray(def.keywords) && def.keywords.length >= 1, `${hub}/${def.slug}: missing keywords`);
      assert.ok(typeof def.lastUpdated === "string" && def.lastUpdated.length >= 8, `${hub}/${def.slug}: missing lastUpdated`);
      assert.ok(Array.isArray(def.fields) && def.fields.length >= 1, `${hub}/${def.slug}: must have >= 1 input field`);
      assert.ok(map.has(def.slug), `${hub}/${def.slug}: not registered in ${hub} map (would 404!)`);

      const expectedPath = `${pathPrefix}/${def.slug}`;
      assert.ok(
        catalogByPath.has(expectedPath),
        `${hub}/${def.slug}: missing from unified catalog at ${expectedPath}`
      );

      // 2. Default inputs scenario
      const base = buildBaseInputs(def);
      const defaultRes = def.compute(base);
      assert.ok(!defaultRes.error, `${hub}/${def.slug} [defaults]: unexpected error: ${defaultRes.error}`);
      assertValidResult(hub, def.slug, "defaults", defaultRes);
      totalScenarios++;

      // 3. Zero / Empty / Negative / Garbage resilience
      const zeros: Record<string, string | number | boolean> = { ...base };
      const empties: Record<string, string | number | boolean> = { ...base };
      const garbage: Record<string, string | number | boolean> = { ...base };
      for (const f of def.fields) {
        if (f.type === "number") {
          zeros[f.id] = 0;
          empties[f.id] = "";
          garbage[f.id] = "not-a-number";
        }
      }
      assertValidResult(hub, def.slug, "zeros", def.compute(zeros));
      assertValidResult(hub, def.slug, "empties", def.compute(empties));
      assertValidResult(hub, def.slug, "garbage", def.compute(garbage));
      totalScenarios += 3;

      // 4. Field-by-field boundary & option matrix (min, max, all select options, checkbox toggles)
      for (const f of def.fields) {
        if (f.type === "number") {
          if (typeof f.min === "number") {
            assertValidResult(hub, def.slug, `${f.id}=min(${f.min})`, def.compute({ ...base, [f.id]: f.min }));
            totalScenarios++;
          }
          if (typeof f.max === "number") {
            assertValidResult(hub, def.slug, `${f.id}=max(${f.max})`, def.compute({ ...base, [f.id]: f.max }));
            totalScenarios++;
          }
        } else if (f.type === "select" && Array.isArray(f.options)) {
          for (const opt of f.options) {
            assertValidResult(hub, def.slug, `${f.id}=${opt.value}`, def.compute({ ...base, [f.id]: opt.value }));
            totalScenarios++;
          }
        } else if (f.type === "checkbox") {
          assertValidResult(hub, def.slug, `${f.id}=true`, def.compute({ ...base, [f.id]: true }));
          assertValidResult(hub, def.slug, `${f.id}=false`, def.compute({ ...base, [f.id]: false }));
          totalScenarios += 2;
        }
      }
    }
  }

  if (failures.length > 0) {
    console.error(`FOUND ${failures.length} FAILURES:`);
    for (const f of failures.slice(0, 60)) console.error(" -", f);
    process.exit(1);
  }

  console.log(
    JSON.stringify(
      {
        status: "PASS",
        calculatorsVerified: totalTools,
        totalScenariosExecuted: totalScenarios,
        catalogEntries: catalog.length,
      },
      null,
      2
    )
  );
}

main();
