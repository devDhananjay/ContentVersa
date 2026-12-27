import fs from "fs";
import path from "path";
import { ALL_GLOBAL500_CALC, ALL_GLOBAL500_INTERACTIVE, ALL_GLOBAL500_TOOLS } from "../../lib/tools/packs/global500";
import { getUnifiedToolCatalog, searchToolCatalog } from "../../lib/tools/catalog";

interface BugEntry {
  bugId: string;
  toolSlug: string;
  toolName: string;
  url: string;
  severity: "P0" | "P1" | "P2" | "P3";
  scenario: string;
  expected: string;
  actual: string;
}

const BAD_TOKENS = ["NaN", "Infinity", "undefined", "Invalid Date"];

function hasBadOutput(val: unknown): string | null {
  const str = typeof val === "string" ? val : JSON.stringify(val ?? "");
  for (const tok of BAD_TOKENS) {
    if (str.includes(tok)) return `Output contains "${tok}"`;
  }
  return null;
}

async function main() {
  fs.mkdirSync("docs/qa", { recursive: true });
  const bugs: BugEntry[] = [];
  let bugSeq = 1;
  const addBug = (b: Omit<BugEntry, "bugId">) => {
    bugs.push({ bugId: `BUG-${String(bugSeq++).padStart(3, "0")}`, ...b });
  };

  const catalog = getUnifiedToolCatalog();
  const catalogBySlug = new Map(catalog.map((c) => [c.slug, c]));

  // 1. Inventory & Searchability
  const inventory = ALL_GLOBAL500_TOOLS.map((t, i) => {
    const catEntry = catalogBySlug.get(t.slug);
    const searchHits = searchToolCatalog(t.title.split(" ").slice(0, 3).join(" "), 50, catalog);
    const searchable = searchHits.some((h) => h.slug === t.slug);
    if (!catEntry) {
      addBug({
        toolSlug: t.slug,
        toolName: t.title,
        url: `/tools/${t.hub}/${t.slug}`,
        severity: "P0",
        scenario: "Catalog Discovery",
        expected: "Present in getUnifiedToolCatalog()",
        actual: "Missing from catalog",
      });
    }
    return {
      id: `cv-g500-${String(i + 1).padStart(3, "0")}`,
      slug: t.slug,
      name: t.title,
      hub: t.hub,
      category: catEntry?.category ?? t.hub,
      url: catEntry?.path ?? `/tools/${t.hub}/${t.slug}`,
      searchable,
      status: catEntry ? "Discovered" : "Missing",
    };
  });

  // 2. Deep Edge-Case Testing for all 360 Calc Tools
  let calcPassed = 0;
  for (const tool of ALL_GLOBAL500_CALC) {
    const url = `/tools/${tool.hub}/${tool.slug}`;
    let toolOk = true;
    const defaults: Record<string, string | number | boolean> = {};
    for (const f of tool.fields) defaults[f.id] = f.defaultValue;

    const scenarios: Array<{ name: string; values: Record<string, string | number | boolean> }> = [
      { name: "defaults", values: defaults },
      {
        name: "zeros",
        values: Object.fromEntries(tool.fields.map((f) => [f.id, f.type === "number" ? 0 : f.type === "checkbox" ? false : f.defaultValue])),
      },
      {
        name: "negatives",
        values: Object.fromEntries(tool.fields.map((f) => [f.id, f.type === "number" ? -50 : f.defaultValue])),
      },
      {
        name: "decimals",
        values: Object.fromEntries(tool.fields.map((f) => [f.id, f.type === "number" ? 1.375 : f.defaultValue])),
      },
      {
        name: "large_numbers",
        values: Object.fromEntries(tool.fields.map((f) => [f.id, f.type === "number" ? 1e9 : f.defaultValue])),
      },
      {
        name: "invalid_text_and_dates",
        values: Object.fromEntries(
          tool.fields.map((f) => [
            f.id,
            f.type === "date" ? "invalid-date" : f.type === "text" ? "<script>alert(1)</script>" : f.defaultValue,
          ])
        ),
      },
    ];

    for (const sc of scenarios) {
      try {
        const out = tool.compute(sc.values);
        if (!out || (!out.metrics?.length && !out.error)) {
          toolOk = false;
          addBug({
            toolSlug: tool.slug,
            toolName: tool.title,
            url,
            severity: "P1",
            scenario: sc.name,
            expected: "Non-empty metrics or graceful error",
            actual: "Empty output object",
          });
        }
        const bad = hasBadOutput(out);
        if (bad) {
          toolOk = false;
          addBug({
            toolSlug: tool.slug,
            toolName: tool.title,
            url,
            severity: sc.name === "defaults" ? "P1" : "P2",
            scenario: sc.name,
            expected: "Clean formatted numbers/dates without NaN/Infinity/Invalid Date",
            actual: `${bad}: ${JSON.stringify(out.metrics?.slice(0, 2))}`,
          });
        }
      } catch (err) {
        toolOk = false;
        addBug({
          toolSlug: tool.slug,
          toolName: tool.title,
          url,
          severity: "P0",
          scenario: sc.name,
          expected: "Graceful handling without exception",
          actual: err instanceof Error ? err.message : String(err),
        });
      }
    }
    if (toolOk) calcPassed++;
  }

  // 3. Deep Edge-Case & Security Testing for all 140 Interactive Tools
  let interPassed = 0;
  for (const tool of ALL_GLOBAL500_INTERACTIVE) {
    const url = `/tools/${tool.hub}/${tool.slug}`;
    let toolOk = true;
    const opts: Record<string, string | number | boolean> = {};
    for (const o of tool.options ?? []) opts[o.id] = o.defaultValue;

    const scenarios = [
      { name: "defaults", input: tool.defaultInput, sec: tool.defaultSecondaryInput ?? "" },
      { name: "empty", input: "", sec: "" },
      { name: "whitespace", input: "   \n\t   ", sec: "  " },
      { name: "unicode_hindi_emoji", input: "नमस्ते भारत 🚀 مرحبا ₹1,234", sec: "टेस्ट" },
      { name: "xss_payload", input: '<img src=x onerror=alert(1)><script>alert("xss")</script>', sec: "<script>1</script>" },
      { name: "long_text_5k", input: "contentverse ".repeat(400), sec: "test ".repeat(100) },
    ];

    for (const sc of scenarios) {
      try {
        const out = await Promise.resolve(tool.process({ input: sc.input, secondaryInput: sc.sec, options: opts }));
        if (!out) {
          toolOk = false;
          addBug({
            toolSlug: tool.slug,
            toolName: tool.title,
            url,
            severity: "P1",
            scenario: sc.name,
            expected: "Valid InteractiveOutput",
            actual: "Null/undefined output",
          });
          continue;
        }
        const bad = hasBadOutput(out);
        if (bad) {
          toolOk = false;
          addBug({
            toolSlug: tool.slug,
            toolName: tool.title,
            url,
            severity: "P2",
            scenario: sc.name,
            expected: "No NaN/Infinity/Invalid Date",
            actual: bad,
          });
        }
        if (out.previewSvg && /<script|onerror=|onload=/i.test(out.previewSvg)) {
          toolOk = false;
          addBug({
            toolSlug: tool.slug,
            toolName: tool.title,
            url,
            severity: "P0",
            scenario: sc.name,
            expected: "Sanitized SVG preview without script/event handlers",
            actual: "Unsanitized script or event handler in previewSvg",
          });
        }
      } catch (err) {
        toolOk = false;
        addBug({
          toolSlug: tool.slug,
          toolName: tool.title,
          url,
          severity: "P0",
          scenario: sc.name,
          expected: "Graceful handling without exception",
          actual: err instanceof Error ? err.message : String(err),
        });
      }
    }
    if (toolOk) interPassed++;
  }

  // 4. Deterministic Reference Accuracy Tests
  const calcMap = new Map(ALL_GLOBAL500_CALC.map((t) => [t.slug, t]));
  const interMap = new Map(ALL_GLOBAL500_INTERACTIVE.map((t) => [t.slug, t]));

  const accuracyChecks: Array<{ slug: string; name: string; pass: boolean; detail: string }> = [];
  const checkCalc = (slug: string, name: string, vals: Record<string, string | number | boolean>, assertFn: (out: ReturnType<typeof calcMap.get> extends infer T ? T extends { compute: (v: Record<string, string | number | boolean>) => infer R } ? R : never : never) => boolean) => {
    const t = calcMap.get(slug);
    if (!t) { accuracyChecks.push({ slug, name, pass: false, detail: "Tool not found" }); return; }
    const out = t.compute(vals);
    const pass = assertFn(out as never);
    accuracyChecks.push({ slug, name, pass, detail: pass ? "Exact match" : JSON.stringify(out.metrics) });
    if (!pass) {
      addBug({ toolSlug: slug, toolName: t.title, url: `/tools/${t.hub}/${slug}`, severity: "P1", scenario: `Accuracy: ${name}`, expected: name, actual: JSON.stringify(out.metrics) });
    }
  };

  checkCalc("ielts-band-score-calculator", "IELTS (7.5+7.0+6.5+7.5)/4 = 7.0", { listening: 7.5, reading: 7.0, writing: 6.5, speaking: 7.5 }, (o) => o.metrics[0]?.value === "7");
  checkCalc("ohms-law-power-circuit-calc", "12V / 240Ω = 50 mA & 0.6 W", { volts: 12, ohms: 240 }, (o) => o.metrics[0]?.value.includes("50 mA") && o.metrics[1]?.value.includes("0.6 W"));
  checkCalc("apr-vs-apy-effective-rate", "12% APR monthly = 12.683% APY", { apr: 12, freq: "12" }, (o) => o.metrics[0]?.value.startsWith("12.683%"));
  checkCalc("chmod-unix-permission-calculator", "755 = -rwxr-xr-x", { owner: 7, group: 5, public: 5 }, (o) => o.metrics[1]?.value === "-rwxr-xr-x");
  checkCalc("leap-year-birthday-planner", "2024 is leap year", { year: 2024 }, (o) => o.metrics[0]?.value.includes("Leap Year"));
  checkCalc("ph-poh-hydronium-calculator", "pH 3 => pOH 11, Acidic", { ph: 3 }, (o) => o.metrics[0]?.value === "11" && o.metrics[2]?.value === "Acidic");
  checkCalc("indian-financial-year-ay-finder", "2026-04-15 is FY 2026-27", { date: "2026-04-15" }, (o) => o.metrics[0]?.value === "FY 2026-27");
  checkCalc("net-promoter-score-nps-calc", "50 Promoters, 30 Passives, 20 Detractors => NPS 30", { promoters: 50, passives: 30, detractors: 20 }, (o) => o.metrics[0]?.value === "30");

  // Interactive accuracy
  const ibanOut = await Promise.resolve(interMap.get("iban-bic-format-validator")!.process({ input: "GB82 WEST 1234 5698 7654 32", secondaryInput: "", options: {} }));
  const ibanPass = ibanOut.metrics?.[0]?.value.includes("VALID") ?? false;
  accuracyChecks.push({ slug: "iban-bic-format-validator", name: "Valid UK IBAN MOD-97", pass: ibanPass, detail: JSON.stringify(ibanOut.metrics) });

  const wcagOut = await Promise.resolve(interMap.get("wcag-contrast-ratio-checker")!.process({ input: "#000000", secondaryInput: "#ffffff", options: {} }));
  const wcagPass = wcagOut.metrics?.[0]?.value === "21:1";
  accuracyChecks.push({ slug: "wcag-contrast-ratio-checker", name: "#000 vs #fff = 21:1", pass: wcagPass, detail: JSON.stringify(wcagOut.metrics) });

  const cidrOut = await Promise.resolve(interMap.get("cidr-subnet-mask-calculator")!.process({ input: "10.0.0.5/24", secondaryInput: "", options: {} }));
  const cidrPass = cidrOut.metrics?.[0]?.value === "10.0.0.0/24" && cidrOut.metrics?.[3]?.value === "254";
  accuracyChecks.push({ slug: "cidr-subnet-mask-calculator", name: "10.0.0.5/24 => 254 hosts", pass: cidrPass, detail: JSON.stringify(cidrOut.metrics) });

  fs.writeFileSync("docs/qa/TOOL_INVENTORY.json", JSON.stringify({ totalDiscovered: inventory.length, tools: inventory }, null, 2));
  fs.writeFileSync("docs/qa/TOOL_TEST_CASES.json", JSON.stringify({ accuracyChecks, totalEdgeCaseRuns: ALL_GLOBAL500_CALC.length * 6 + ALL_GLOBAL500_INTERACTIVE.length * 6 }, null, 2));
  fs.writeFileSync("docs/qa/FUNCTIONAL_TEST_REPORT.json", JSON.stringify({
    executedAt: new Date().toISOString(),
    totalTools: ALL_GLOBAL500_TOOLS.length,
    calcPassed,
    calcTotal: ALL_GLOBAL500_CALC.length,
    interPassed,
    interTotal: ALL_GLOBAL500_INTERACTIVE.length,
    accuracyPassed: accuracyChecks.filter((a) => a.pass).length,
    accuracyTotal: accuracyChecks.length,
    bugsCount: bugs.length,
    bugs,
  }, null, 2));

  console.log(JSON.stringify({
    totalTools: ALL_GLOBAL500_TOOLS.length,
    calcPassed,
    calcTotal: ALL_GLOBAL500_CALC.length,
    interPassed,
    interTotal: ALL_GLOBAL500_INTERACTIVE.length,
    accuracyPassed: accuracyChecks.filter((a) => a.pass).length,
    accuracyTotal: accuracyChecks.length,
    bugsFound: bugs.length,
    bySeverity: bugs.reduce((acc, b) => { acc[b.severity] = (acc[b.severity] || 0) + 1; return acc; }, {} as Record<string, number>),
  }, null, 2));
}

main();
