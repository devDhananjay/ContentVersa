import { appendFileSync, existsSync, readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { getUnifiedToolCatalog, searchToolCatalog } from "../../lib/tools/catalog";

const evidence = process.env.QA_OUTPUT ?? "docs/qa/deep-audit";
mkdirSync(evidence, { recursive: true });
const file = join(evidence, "SEARCH_DISCOVERY.jsonl");
const complete = new Set<string>(existsSync(file)
  ? readFileSync(file, "utf8").trim().split("\n").filter(Boolean).map((line) => JSON.parse(line).path)
  : []);
const catalog = getUnifiedToolCatalog();
const tools = catalog.filter(({ id, path }) => !id.startsWith("hub-") && !complete.has(path));
for (let index = 0; index < tools.length; index += 50) {
  const results = tools.slice(index, index + 50).map(({ path, name }) => {
    const start = performance.now();
    const hits = searchToolCatalog(name, 12, catalog);
    const position = hits.findIndex((hit) => hit.path === path);
    return { path, rank: position < 0 ? null : position + 1, ms: Math.round((performance.now() - start) * 10) / 10 };
  });
  appendFileSync(file, results.map((result) => JSON.stringify(result)).join("\n") + "\n");
}
