import { getUnifiedToolCatalog } from "@/lib/tools/catalog";
import type { CalcToolDef } from "@/lib/tools/verse-types";
import type { InteractiveToolDef } from "@/lib/tools/interactive-types";
import { global1000DeveloperCalc, global1000DeveloperInteractive } from "@/lib/tools/packs/global1000/developer";
import { global1000FinanceCalc } from "@/lib/tools/packs/global1000/finance";
import { global1000EducationCalc } from "@/lib/tools/packs/global1000/education";
import { global1000BusinessCalc } from "@/lib/tools/packs/global1000/business";
import { global1000IndiaCalc } from "@/lib/tools/packs/global1000/india";
import { global1000SeoCalc, global1000SeoInteractive } from "@/lib/tools/packs/global1000/seo";
import { global1000SocialCalc, global1000SocialInteractive } from "@/lib/tools/packs/global1000/social";
import { global1000MediaCalc, global1000MediaInteractive } from "@/lib/tools/packs/global1000/media";
import { global1000LifestyleCalc } from "@/lib/tools/packs/global1000/lifestyle";

const allNewCalc: CalcToolDef[] = [
  ...global1000DeveloperCalc,
  ...global1000FinanceCalc,
  ...global1000EducationCalc,
  ...global1000BusinessCalc,
  ...global1000IndiaCalc,
  ...global1000SeoCalc,
  ...global1000SocialCalc,
  ...global1000MediaCalc,
  ...global1000LifestyleCalc,
];

const allNewInter: InteractiveToolDef[] = [
  ...global1000DeveloperInteractive,
  ...global1000SeoInteractive,
  ...global1000SocialInteractive,
  ...global1000MediaInteractive,
];

const catalog = getUnifiedToolCatalog();
const pathCounts = new Map<string, number>();
for (const { path } of catalog) pathCounts.set(path, (pathCounts.get(path) ?? 0) + 1);

const errors: string[] = [];
const seen = new Set<string>();
for (const tool of [...allNewCalc, ...allNewInter]) {
  const path = `/tools/${tool.hub}/${tool.slug}`;
  if (seen.has(path)) errors.push(`Duplicate tool in pack: ${path}`);
  if (pathCounts.get(path) !== 1) errors.push(`Expected exactly one catalog entry: ${path}`);
  seen.add(path);
}

async function main() {
  // Run functional & edge-case tests on every CalcToolDef
  let calcTested = 0;
  for (const tool of allNewCalc) {
    calcTested++;
    const defaults: Record<string, string | number | boolean> = {};
    const zeros: Record<string, string | number | boolean> = {};
    for (const f of tool.fields) {
      defaults[f.id] = f.defaultValue;
      zeros[f.id] = f.type === "number" ? 0 : f.type === "checkbox" ? false : "";
    }
    for (const [label, input] of [["default", defaults], ["empty", {}], ["zero", zeros]] as const) {
      try {
        const res = tool.compute(input);
        const first = res?.metrics?.[0];
        if (!first?.label || first.value === undefined || String(first.value).includes("NaN") || String(first.value).includes("Infinity")) {
          errors.push(`Calc ${tool.slug} (${label}) returned invalid metric: ${JSON.stringify(first)}`);
        }
      } catch (e) {
        errors.push(`Calc ${tool.slug} (${label}) threw: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  }

  // Run functional & edge-case tests on every InteractiveToolDef
  let interTested = 0;
  for (const tool of allNewInter) {
    interTested++;
    const opts: Record<string, string | number | boolean> = {};
    for (const o of tool.options ?? []) opts[o.id] = o.defaultValue;
    for (const [label, inp] of [["default", tool.defaultInput], ["empty", ""]] as const) {
      try {
        const res = await tool.process({ input: inp, secondaryInput: tool.defaultSecondaryInput ?? "", options: opts });
        if (!res || (typeof res.outputText !== "string" && !res.metrics?.length &&
          typeof res.previewSvg !== "string" && typeof res.error !== "string")) {
          errors.push(`Interactive ${tool.slug} (${label}) returned no result or validation message`);
        }
      } catch (e) {
        errors.push(`Interactive ${tool.slug} (${label}) threw: ${e instanceof Error ? e.message : String(e)}`);
      }
    }
  }

  console.log(JSON.stringify({
    status: errors.length ? "FAIL" : "PASS",
    newCalcCount: allNewCalc.length,
    newInterCount: allNewInter.length,
    totalNewTools: allNewCalc.length + allNewInter.length,
    calcTested,
    interTested,
    totalCatalogEntries: catalog.length,
    totalNonHubTools: catalog.filter((t) => !t.id.startsWith("hub-")).length,
    paths: [...seen].sort(),
    errors,
  }, null, 2));
  if (errors.length) process.exit(1);
}
void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
