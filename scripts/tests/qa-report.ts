import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { GLOBAL3000_META } from "../../lib/tools/packs/global3000/manifest";
import { ALL_GLOBAL500_CALC, ALL_GLOBAL500_INTERACTIVE } from "../../lib/tools/packs/global500";

const directory = process.env.QA_OUTPUT ?? "docs/qa/deep-audit";
function read<T>(name: string, fallback: T): T {
  const file = join(directory, name);
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) as T : fallback;
}
function lines<T extends { path: string }>(name: string) {
  const file = join(directory, name);
  const values = existsSync(file) ? readFileSync(file, "utf8").trim().split("\n").filter(Boolean) : [];
  return new Map(values.map((line) => {
    const item = JSON.parse(line) as T;
    return [item.path, item] as const;
  }));
}
function write(name: string, value: unknown) {
  writeFileSync(join(directory, name), JSON.stringify(value, null, 2) + "\n");
}

type CatalogTool = { id: string; slug: string; name: string; path: string; category: string; kind: string; processing: string };
type BrowserEvidence = { status: string; detail: string };
const catalog = read<CatalogTool[]>("TOOL_INVENTORY.json", []);
if (!catalog.length) throw new Error("Generate the QA inventory first");

const routes = lines<{ path: string; http: number; status: string; ttfbMs?: number; location?: string }>("ROUTE_RESULTS.jsonl");
const searches = lines<{ path: string; rank: number | null; ms: number }>("SEARCH_DISCOVERY.jsonl");
const baselineWorkflows = read<Record<string, BrowserEvidence>>("evidence/tool-workflows.json", {});
const retestWorkflows = read<Record<string, BrowserEvidence>>("evidence/tool-workflow-retests.json", {});
const converterWorkflows = read<Record<string, BrowserEvidence>>("evidence/follow-up/conversion-browser.json", {});
const browserWorkflows = { ...baselineWorkflows, ...retestWorkflows, ...converterWorkflows };
const global3000 = read("evidence/global3000.json", { status: "NOT_TESTED" }).status;
const global1000 = read<{ status: string; paths?: string[] }>("evidence/global1000.json", { status: "NOT_TESTED" });
const global500 = read("evidence/global500.json", { bugsFound: -1 }).bugsFound;
const global1000Paths = new Set(global1000.paths ?? []);
const meta3000 = new Map(GLOBAL3000_META.map((tool) => [`/tools/${tool.hub}/${tool.slug}`, tool]));
const engine500 = new Set<string>([...ALL_GLOBAL500_CALC, ...ALL_GLOBAL500_INTERACTIVE]
  .map((tool) => `/tools/${tool.hub}/${tool.slug}`));

const cases = {
  "ROUTE": { test: "Fetch registered URL in each available locale", expected: "Expected HTTP status and rendered heading for public HTML pages" },
  "SEARCH": { test: "Search official catalog label", expected: "Tool URL in the first 12 results" },
  "G3000-CALC": { test: "Default, blank and zero-state inputs", expected: "Finite primary metric or documented handling", evidence: "evidence/global3000.json" },
  "G3000-INTERACTIVE": { test: "Default sample and empty input with default options", expected: "Result, preview or validation message", evidence: "evidence/global3000.json" },
  "G1000": { test: "Default and empty inputs, plus zero inputs for calculators", expected: "Usable result or validation message and one catalog registration", evidence: "evidence/global1000.json" },
  "G500": { test: "Six profile-specific default and edge inputs per tool", expected: "Usable finite result or validation message", evidence: "evidence/global500.json" },
  "BROWSER": { test: "Tool-specific synthetic workflow in local browser", expected: "The primary action produces the fixture result", evidence: "evidence/tool-workflows.json" },
  "INDEPENDENT": { test: "Tool-specific reference values or output inspection", expected: "Output agrees with an independent reference", evidence: "CALCULATION_ACCURACY_REPORT.md" },
  "UPLOAD": { test: "Synthetic valid and invalid format, size and interaction fixtures", expected: "Valid inputs process and invalid inputs fail clearly" },
  "DOWNLOAD": { test: "Run output action and inspect generated file", expected: "Correct contents, format and integrity" },
  "COMPLETE": { test: "Primary outcome, controls, edge cases, file and browser matrix", expected: "Each applicable requirement is verified" },
};
write("MASTER_TEST_CASES.json", cases);

const tests = catalog.filter(({ kind }) => kind === "tool").map((tool) => {
  const { id, name, path, category, processing } = tool;
  const en = routes.get(path);
  const hi = routes.get("/hi" + path);
  const search = searches.get(path);
  const browser = browserWorkflows[path];
  const pack = meta3000.get(path);
  const engine = pack ? { id: pack.kind === "calc" ? "G3000-CALC" : "G3000-INTERACTIVE", status: global3000 }
    : global1000Paths.has(path) ? { id: "G1000", status: global1000.status }
    : engine500.has(path) ? { id: "G500", status: global500 === 0 ? "PASS" : "NOT_TESTED" }
    : null;
  const primaryStatus = browser?.status === "Browser fixture passed" ? "PASS" : browser ? "BLOCKED" : "NOT_TESTED";
  return {
    id, name, url: path, category, processing,
    testInput: converterWorkflows[path]
      ? "Independent conversion vectors in scripts/tests/qa-conversion-browser.cjs"
      : browser ? "Synthetic browser fixture in scripts/tests/tool-workflow-audit.cjs" : engine ? "Implementation-specific defaults and edge inputs" : null,
    expectedOutput: browser ? "Tool-specific fixture assertion" : engine ? "See master case for the engine check; independent values pending" : null,
    actualOutput: browser?.detail ?? null,
    cases: ["ROUTE", "SEARCH", ...(engine ? [engine.id] : []), "BROWSER", "INDEPENDENT", "UPLOAD", "DOWNLOAD", "COMPLETE"],
    checks: {
      route: { en: en?.status ?? "NOT_TESTED", enHttp: en?.http ?? null, hi: hi?.status ?? "NOT_TESTED", hiHttp: hi?.http ?? null },
      search: { status: !search ? "NOT_TESTED" : search.rank === null ? "FAIL" : "PASS", rank: search?.rank ?? null },
      engine,
      primary: primaryStatus,
      uploadRequirements: "Determine applicability and all supported formats per tool",
      downloadRequirements: "Determine applicability and verify format, contents, integrity and access per tool",
      completeAcceptance: "NOT_TESTED",
    },
    failureDetails: browser?.status.includes("review") ? browser.detail : null,
  };
});

const routeRows = [...routes.values()];
const listedSearch = [...searches.values()];
const redirects = read<{ status: string }[]>("evidence/redirect-results.json", []);
function passingAssertions(name: string) {
  const file = join(directory, "evidence", name);
  return existsSync(file) ? Number(readFileSync(file, "utf8").match(/^# pass (\d+)$/m)?.[1] ?? 0) : 0;
}
const latency = routeRows.filter(({ ttfbMs, http }) => ttfbMs !== undefined && http === 200).map(({ ttfbMs }) => ttfbMs!).sort((a, b) => a - b);
const totals = {
  tools: tests.length,
  hubs: catalog.length - tests.length,
  caseTemplates: Object.keys(cases).length,
  enginesPassed: tests.filter(({ checks }) => checks.engine?.status === "PASS").length,
  browserFixturesCompleted: tests.filter(({ checks }) => checks.primary === "PASS").length,
  browserFixturesForReview: tests.filter(({ checks }) => checks.primary === "BLOCKED").length,
  toolsFullyVerified: 0,
  fullAcceptancePercent: 0,
  routesAttempted: routes.size,
  routePass: routeRows.filter(({ status }) => status === "PASS").length,
  routeFail: routeRows.filter(({ status }) => status === "FAIL").length,
  routeBlocked: routeRows.filter(({ status }) => status === "BLOCKED").length,
  routeRedirectReview: routeRows.filter(({ status }) => status === "NOT_TESTED").length,
  redirectsVerified: redirects.filter(({ status }) => status === "PASS").length,
  searchQueriesExecuted: listedSearch.length,
  searchOutsideTop12: listedSearch.filter(({ rank }) => rank === null).length,
  apiAssertionsPassed: passingAssertions("api-after.log") + passingAssertions("auth-after.log"),
  marketFailureAssertionsPassed: passingAssertions("market-timeout.log"),
  routeTtfbMs: latency.length ? { median: latency[Math.floor(latency.length / 2)], p95: latency[Math.floor(latency.length * .95)] } : null,
};
write("FUNCTIONAL_TEST_REPORT.json", { totals, browserWorkflows, routeEvidence: "ROUTE_RESULTS.jsonl", searchEvidence: "SEARCH_DISCOVERY.jsonl" });
write("QA_PROGRESS.json", {
  ...totals,
  fullAcceptanceStatus: "NOT_TESTED",
  toolsPendingFullAcceptance: tests.length,
  primaryCheckCoveragePercent: Math.round(totals.browserFixturesCompleted / tests.length * 10000) / 100,
  nextTask: "Review route and fixture exceptions, then add independent tool-specific tests in 50-tool batches.",
});
writeFileSync(join(directory, "TOOL_TEST_MANIFEST.json"), "[\n" + tests.map((tool) => JSON.stringify(tool)).join(",\n") + "\n]\n");
