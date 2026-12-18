import assert from "node:assert/strict";
import { getUnifiedToolCatalog } from "../../lib/tools/catalog";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3001").origin;
const locales = process.argv.includes("--both-locales") ? ["", "/hi"] : [""];
const catalog = getUnifiedToolCatalog();
assert.equal(new Set(catalog.map(({ path }) => path)).size, catalog.length, "Duplicate catalog paths");

const destinations = locales.flatMap((prefix) => catalog.map(({ path, category }) => ({
  path: prefix + path,
  category,
})));
type Result = typeof destinations[number] & {
  status: number;
  finalPath?: string;
  canonical?: string;
  noIndex?: boolean;
  heading?: boolean;
  error?: string;
};
const results: Result[] = [];
let next = 0;

async function worker() {
  for (let index = next++; index < destinations.length; index = next++) {
    const item = destinations[index];
    try {
      const response = await fetch(new URL(item.path, origin), {
        signal: AbortSignal.timeout(22_000),
        headers: { "user-agent": "ContentVerse catalog quality check" },
      });
      const html = await response.text();
      const linkTags = Array.from(html.matchAll(/<link\b[^>]*>/gi), ([tag]) => tag);
      const canonical = linkTags.find((tag) => /\brel="canonical"/i.test(tag))?.match(/\bhref="([^"]+)"/i)?.[1];
      const robots = html.match(/<meta\b[^>]*\bname="robots"[^>]*>/i)?.[0] ?? "";
      results[index] = {
        ...item,
        status: response.status,
        finalPath: new URL(response.url).pathname,
        canonical,
        noIndex: /\bnoindex\b/i.test(`${robots} ${response.headers.get("x-robots-tag") ?? ""}`),
        heading: /<h1(?:\s|>)/i.test(html),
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
  console.log(JSON.stringify({ origin, checked: results.length, passed: results.length - failed.length, failed, review, results }, null, 2));
  if (failed.length) process.exitCode = 1;
}

void main();
