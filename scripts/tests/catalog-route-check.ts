import assert from "node:assert/strict";
import { LOCATION_CATEGORIES, LOCATION_CITIES } from "../../lib/tools/places";
import { getUnifiedToolCatalog } from "../../lib/tools/catalog";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3001").origin;
const locales = process.argv.includes("--both-locales") ? ["", "/hi"] : [""];
const catalog = getUnifiedToolCatalog();
const checkWorkspace = process.argv.includes("--workspaces");
const checkAdZones = process.argv.includes("--ad-zones");
const extraWorkspaces = [
  "/tools", "/tools/all", "/tools/alerts", "/tools/docverse", "/tools/text",
  "/tools/pdf", "/tools/image", "/tools/developer", "/tools/business", "/tools/education",
  "/tools/finance", "/tools/india", "/tools/lifestyle", "/tools/media", "/tools/seo", "/tools/social",
  "/goldverse/calculators", "/jobs/tools", "/moneyverse/bank-statement-analyzer", "/moneyverse/screenshot-scan",
  "/jobpilot", "/jobpilot/tracker",
  ...LOCATION_CITIES.flatMap(({ slug }) => LOCATION_CATEGORIES.map((category) => `/tools/locations/${slug}/${category}`)),
];
assert.equal(new Set(catalog.map(({ path }) => path)).size, catalog.length, "Duplicate catalog paths");

const entries = new Map(catalog.map(({ path, category }) => [path, category] as const));
const paths = [...entries.keys()];
if (checkWorkspace) paths.push(...extraWorkspaces.filter((path) => !entries.has(path)));

const destinations = locales.flatMap((prefix) => paths.map((path) => ({
  path: prefix + path,
  category: entries.get(path) ?? "Workspace",
})));
type Result = typeof destinations[number] & {
  status: number;
  finalPath?: string;
  canonical?: string;
  alternates?: string[];
  title?: boolean;
  description?: boolean;
  structuredData?: boolean;
  controls?: number;
  durationMs?: number;
  noIndex?: boolean;
  heading?: boolean;
  workspace?: boolean;
  adZones?: number;
  error?: string;
};
const results: Result[] = [];
let next = 0;

async function worker() {
  for (let index = next++; index < destinations.length; index = next++) {
    const item = destinations[index];
    const start = performance.now();
    try {
      const response = await fetch(new URL(item.path, origin), {
        signal: AbortSignal.timeout(22_000),
        headers: { "user-agent": "ContentVerse catalog quality check" },
      });
      const html = await response.text();
      const linkTags = Array.from(html.matchAll(/<link\b[^>]*>/gi), ([tag]) => tag);
      const canonical = linkTags.find((tag) => /\brel="canonical"/i.test(tag))?.match(/\bhref="([^"]+)"/i)?.[1];
      const robots = html.match(/<meta\b[^>]*\bname="robots"[^>]*>/i)?.[0] ?? "";
      const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] ?? "";
      const workspaceHeaders = checkWorkspace
        ? Array.from(main.matchAll(/<header\b[^>]*class="[^"]*\btool-workspace-hero\b[^"]*"[^>]*>[\s\S]*?<\/header>/gi), ([header]) => header)
        : [];
      results[index] = {
        ...item,
        status: response.status,
        finalPath: new URL(response.url).pathname,
        canonical,
        alternates: linkTags.flatMap((tag) => tag.match(/\bhreflang="([^"]+)"/i)?.slice(1) ?? []),
        title: /<title>[^<]+<\/title>/i.test(html),
        description: /<meta\b[^>]*\bname="description"[^>]*\bcontent="[^"]+"/i.test(html),
        structuredData: /type="application\/ld\+json"/i.test(main),
        controls: [...main.matchAll(/<(?:form|input|select|textarea|button)(?:\s|>)/gi)].length,
        durationMs: Math.round(performance.now() - start),
        noIndex: /\bnoindex\b/i.test(`${robots} ${response.headers.get("x-robots-tag") ?? ""}`),
        heading: /<h1(?:\s|>)/i.test(html),
        ...(checkAdZones ? { adZones: [...main.matchAll(/\bdata-cv-ad-zone="/gi)].length } : {}),
        ...(checkWorkspace ? {
          workspace: workspaceHeaders.length === 1 &&
            /\btool-workspace-art\b/.test(workspaceHeaders[0]) &&
            [...main.matchAll(/<h1(?:\s|>)/gi)].length === 1 &&
            /<h1(?:\s|>)/i.test(workspaceHeaders[0]),
        } : {}),
      };
    } catch (error) {
      results[index] = { ...item, status: 0, error: String(error) };
    }
  }
}

async function main() {
  await Promise.all(Array.from({ length: 3 }, worker));
  const failed = results.filter(({ status }) => status !== 200);
  const review = results.filter(({ status, heading, path, finalPath, canonical }) =>
    status === 200 && (!heading || !canonical || path !== finalPath),
  );
  const workspaceReview = checkWorkspace
    ? results.filter(({ workspace }) => !workspace).map(({ path, status }) => ({ path, status }))
    : undefined;
  const adZoneReview = checkAdZones
    ? results.filter(({ status, adZones }) => status === 200 && !adZones).map(({ path }) => path)
    : undefined;
  console.log(JSON.stringify({ origin, checked: results.length, passed: results.length - failed.length, failed, review, workspaceReview, adZoneReview, results }, null, 2));
  if (failed.length || workspaceReview?.length) process.exitCode = 1;
}

void main();
