import assert from "node:assert/strict";
import { getTopToolQueries } from "../../lib/seo/tool-query-coverage";

const url = "https://contentverse.co.in/tools/finance/rent-vs-buy";
const hindi = "https://contentverse.co.in/hi/tools/images-to-pdf";
const allowed = new Map([[url, "/tools/finance/rent-vs-buy"], [hindi, "/hi/tools/images-to-pdf"]]);
const row = (page: string, query: string, impressions: number, clicks = 0, position = 8) => ({
  keys: [page, query], impressions, clicks, ctr: impressions ? clicks / impressions : 0, position,
});
const results = getTopToolQueries([
  row(url, "rent vs buy", 20, 1),
  row(url, "rent vs buy calculator excel", 40),
  row(url, "Rent vs Buy Calculator Excel", 35),
  row(url, "compare renting and buying", 18),
  row(url, "rent vs buying house", 10),
  row(url, "", 99),
  row(url, "no data", 0),
  row(hindi, "फोटो से पीडीएफ", 11),
  row("https://contentverse.co.in/blog/unrelated", "blog", 1000),
], allowed);
assert.deepEqual(results.get("/tools/finance/rent-vs-buy")?.map(({ query }) => query), [
  "rent vs buy calculator excel", "rent vs buy", "compare renting and buying",
]);
assert.equal(results.get("/hi/tools/images-to-pdf")?.[0].query, "फोटो से पीडीएफ");
assert.equal(results.size, 2);
assert.equal(getTopToolQueries([], allowed).size, 0);
console.log("Verified per-URL query selection, language separation, deduplication and sitemap scope.");
