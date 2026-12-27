import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { getUnifiedToolCatalog } from "../../lib/tools/catalog";
import { LOCATION_CATEGORIES, LOCATION_CITIES } from "../../lib/tools/places";

const output = process.env.QA_OUTPUT ?? "docs/qa/deep-audit";
mkdirSync(output, { recursive: true });

function write(name: string, value: unknown) {
  writeFileSync(join(output, name), JSON.stringify(value, null, 2) + "\n");
}

const tools = getUnifiedToolCatalog()
  .map(({ id, slug, name, path, category, verse, processing, authRequired, status }) => ({
    id, slug, name, path, category, verse, processing, authRequired, catalogStatus: status,
    kind: id.startsWith("hub-") ? "hub" : "tool",
  }))
  .sort((a, b) => a.path.localeCompare(b.path, "en"));
if (new Set(tools.map(({ path }) => path)).size !== tools.length) throw new Error("Duplicate catalog URL");
write("TOOL_INVENTORY.json", tools);

function readRoutes(directory = "app", segments: string[] = []): Route[] {
  const path = "/" + segments.join("/");
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry): Route[] => {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name.startsWith("_") || entry.name.startsWith("@")) return [];
      return readRoutes(file, entry.name.startsWith("(") ? segments : [...segments, entry.name]);
    }
    const routeFile = /^route\.[jt]s$/.test(entry.name);
    const metadataFile = /^(?:robots|sitemap|manifest)\.[jt]s$/.test(entry.name);
    if (!routeFile && !metadataFile && !/^page\.[jt]sx?$/.test(entry.name)) return [];
    const type = metadataFile ? "metadata" : routeFile ? path.startsWith("/api/") ? "api" : "handler" : "page";
    const methods = routeFile
      ? [...new Set(readFileSync(file, "utf8").match(/\b(?:GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)(?=\s*[(=,}])/g) ?? [])].sort()
      : ["GET"];
    const url = metadataFile
      ? join(path, ({ robots: "robots.txt", sitemap: "sitemap.xml", manifest: "manifest.webmanifest" })[
        entry.name.split(".")[0] as "robots" | "sitemap" | "manifest"
      ])
      : path;
    return [{ path: url, type, dynamic: path.includes("["), methods, file }];
  });
}

type Route = { path: string; type: string; dynamic: boolean; methods: string[]; file: string };
const templates = readRoutes().sort((a, b) => a.path.localeCompare(b.path, "en"));
const catalogPaths = new Set(tools.map(({ path }) => path));
const staticPaths = new Set(templates.filter(({ dynamic, type }) => !dynamic && type !== "api").map(({ path }) => path));
const locationPaths = LOCATION_CITIES.flatMap(({ slug }) => LOCATION_CATEGORIES.map((category) => `/tools/locations/${slug}/${category}`));
const inventoryPaths = new Set([...staticPaths, ...catalogPaths, ...locationPaths]);

async function main() {
  const origin = process.env.QA_ORIGIN ? new URL(process.env.QA_ORIGIN) : null;
  if (origin && !["127.0.0.1", "[::1]", "localhost"].includes(origin.hostname)) {
    throw new Error("Run the full route crawl against a loopback QA preview");
  }
  const sitemapEvidence = [];
  if (origin) {
    for (const sitemap of ["/sitemap.xml", "/tools-sitemap.xml", "/news-sitemap.xml"]) {
      try {
        const response = await fetch(new URL(sitemap, origin), { signal: AbortSignal.timeout(25_000) });
        const xml = await response.text();
        const paths = [...xml.matchAll(/<(?:news:)?loc>([^<]+)<\/(?:news:)?loc>/g)]
          .map(([, url]) => new URL(url.replaceAll("&amp;", "&")))
          .filter(({ hostname }) => ["contentverse.co.in", "localhost", "127.0.0.1"].includes(hostname))
          .map(({ pathname }) => pathname);
        sitemapEvidence.push({ sitemap, status: response.status, entries: paths.length });
        if (response.ok) paths.forEach((path) => inventoryPaths.add(path));
      } catch (error) {
        sitemapEvidence.push({ sitemap, status: 0, error: String(error) });
      }
    }
  }

  if (process.argv.includes("--both-locales")) {
    for (const path of [...catalogPaths, ...locationPaths]) inventoryPaths.add("/hi" + path);
  }
  const paths = Array.from(inventoryPaths).sort((a, b) => a.localeCompare(b, "en"));
  write("WEBSITE_ROUTE_INVENTORY.json", {
    source: "Next.js app directory, tool catalog, location definitions and preview sitemaps",
    counts: {
      pageTemplates: templates.filter(({ type }) => type === "page").length,
      apiTemplates: templates.filter(({ type }) => type === "api").length,
      gettableConcretePaths: paths.length,
      tools: tools.filter(({ kind }) => kind === "tool").length,
      hubs: tools.filter(({ kind }) => kind === "hub").length,
    },
    sitemapEvidence, templates, paths,
  });
  if (!origin || !process.argv.includes("--crawl")) return;

  const evidenceFile = join(output, "ROUTE_RESULTS.jsonl");
  const attempted = new Map<string, string>();
  if (existsSync(evidenceFile)) {
    for (const line of readFileSync(evidenceFile, "utf8").trim().split("\n").filter(Boolean)) {
      const result = JSON.parse(line);
      attempted.set(result.path, result.status);
    }
  }
  const completed = new Set([...attempted].filter(([, status]) => status !== "BLOCKED").map(([path]) => path));
  const filter = process.env.QA_PATH_PREFIX ?? "";
  const pending = paths.filter((path) => path.startsWith(filter) && !completed.has(path));
  const missingProbes = filter ? [] : ["/contentverse-audit-missing-page", "/tools/contentverse-audit-missing-tool"];
  const expected404s = ["/news/preview", ...missingProbes];
  for (const path of missingProbes) {
    if (!completed.has(path)) pending.push(path);
  }

  async function check(path: string) {
    const start = performance.now();
    try {
      const response = await fetch(new URL(path, origin!), {
        signal: AbortSignal.timeout(25_000),
        headers: { "user-agent": "Googlebot" },
        redirect: "manual",
      });
      const ttfbMs = Math.round(performance.now() - start);
      const html = await response.text();
      const canonical = html.match(/<link[^>]*\brel="canonical"[^>]*\bhref="([^"]+)"/i)?.[1];
      const h1 = /<h1[\s>]/i.test(html);
      const robots = html.match(/<meta[^>]*name="robots"[^>]*content="([^"]+)"/i)?.[1];
      const location = response.headers.get("location") ?? undefined;
      const expected404 = expected404s.includes(path);
      const isPage = ![...path.slice(1).split("/")].some((segment) => /\.(xml|txt|webmanifest|js|ico|png)$/.test(segment));
      const status = expected404 ? (response.status === 404 ? "PASS" : "FAIL")
        : response.ok && (!isPage || h1) ? "PASS"
        : response.status >= 300 && response.status < 400 ? "NOT_TESTED" : "FAIL";
      return { path, origin: origin!.origin, status, http: response.status, ...(isPage ? { h1 } : {}), canonical, robots, location, ttfbMs };
    } catch (error) {
      return { path, origin: origin!.origin, status: "BLOCKED", http: 0, error: String(error) };
    }
  }

  const batchSize = 50;
  const concurrency = 6;
  for (let offset = 0; offset < pending.length; offset += batchSize) {
    const batch = pending.slice(offset, offset + batchSize);
    for (let index = 0; index < batch.length; index += concurrency) {
      const results = await Promise.all(batch.slice(index, index + concurrency).map(check));
      appendFileSync(evidenceFile, results.map((result) => JSON.stringify(result)).join("\n") + "\n");
    }
    console.error(`Route batch complete (${Math.min(offset + batchSize, pending.length)}/${pending.length})`);
  }
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
