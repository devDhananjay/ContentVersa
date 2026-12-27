import fs from "fs";
import { ALL_GLOBAL500_TOOLS } from "../../lib/tools/packs/global500";

const BASE = process.argv[2] || "http://127.0.0.1:3089";

async function checkUrl(path: string) {
  const res = await fetch(`${BASE}${path}`, { redirect: "manual" });
  const html = await res.text();
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const hasH1 = /<h1[\s>]/i.test(html);
  const hasJsonLd = /application\/ld\+json/i.test(html);
  const hasError = /Application error|__next_error__|This page could not be found/i.test(html);
  return {
    path,
    status: res.status,
    hasTitle: Boolean(titleMatch?.[1]),
    title: titleMatch?.[1] ?? "",
    hasDesc: Boolean(descMatch?.[1]),
    hasCanon: Boolean(canonMatch?.[1]),
    hasH1,
    hasJsonLd,
    hasError,
  };
}

async function main() {
  const paths = ALL_GLOBAL500_TOOLS.map((t) => `/tools/${t.hub}/${t.slug}`);
  // Also regression-check homepage, /tools/all, and 5 existing tools
  const regressionPaths = [
    "/",
    "/tools/all",
    "/tools",
    "/tools/emi-calculator",
    "/tools/finance/ctc-salary-breakup",
    "/tools/developer/json-tools",
    "/tools/seo/meta-serp-preview",
    "/tools/merge-pdf",
  ];

  const allPaths = [...regressionPaths, ...paths];
  const results: Array<Awaited<ReturnType<typeof checkUrl>>> = [];
  const BATCH = 20;
  for (let i = 0; i < allPaths.length; i += BATCH) {
    const chunk = allPaths.slice(i, i + BATCH);
    const chunkRes = await Promise.all(chunk.map(checkUrl));
    results.push(...chunkRes);
  }

  const failures = results.filter(
    (r) => r.status !== 200 || !r.hasTitle || !r.hasDesc || !r.hasH1 || r.hasError
  );
  const uniqueTitles = new Set(results.map((r) => r.title));

  const summary = {
    status: failures.length === 0 ? "PASS" : "FAIL",
    totalChecked: results.length,
    regressionChecked: regressionPaths.length,
    newToolsChecked: paths.length,
    http200Count: results.filter((r) => r.status === 200).length,
    uniqueTitlesCount: uniqueTitles.size,
    withCanonical: results.filter((r) => r.hasCanon).length,
    withJsonLd: results.filter((r) => r.hasJsonLd).length,
    failuresCount: failures.length,
    failures: failures.slice(0, 20),
  };

  fs.mkdirSync("docs/qa", { recursive: true });
  fs.writeFileSync("docs/qa/HTTP_SEO_VERIFICATION.json", JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary, null, 2));
  if (failures.length > 0) process.exit(1);
}

main();
