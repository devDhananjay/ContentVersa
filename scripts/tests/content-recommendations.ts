import assert from "node:assert/strict";
import { getContentRecommendations, getNewsRecommendationCategory, type RecommendationContext } from "../../lib/seo/content-recommendations";

import { getPopularFallbackTools, TOOLS_DIRECTORY_RECOMMENDATION } from "../../lib/seo/popular-tool-recommendations";
import { directoryTools } from "../../lib/tools/directory";

const hrefs = (context: RecommendationContext, disabled?: string[], limit?: number) =>
  getContentRecommendations(context, new Set(disabled), limit).map(({ href }) => href);

assert.deepEqual(hrefs({ title: "Premier League football fixtures" }), ["/sports"]);
assert.deepEqual(hrefs({ title: "Vedanta Aluminium ₹3,400 crore buyback" }), ["/finance", "/moneyverse"]);
assert.deepEqual(hrefs({ title: "वंदे भारत एक्सप्रेस का समय बदला" }), ["/tools/train-running-status", "/tools/pnr-status", "/travelverse"]);
assert.deepEqual(hrefs({ title: "മഴ" }), ["/tools/weather"]);
assert.deepEqual(hrefs({ title: "OTT release arrives this Friday", categories: ["entertainment"] }), [
  "/cineverse", "/guides/movies/where-to-watch-ott-india",
]);
assert.deepEqual(hrefs({ title: "SSC CGL admit card out", categories: ["jobs"] }), [
  "/examverse", "/tools/docverse/exam-documents",
]);
assert.deepEqual(hrefs({ title: "Digital arrest scam reported", categories: ["business"] }), ["/cyberverse"]);
assert.deepEqual(hrefs({ categories: ["cricket"] }, ["/sports"], 2), ["/guides/cricket"]);
assert.deepEqual(hrefs({ categories: ["sports", "cricket"] }, [], 2), ["/sports", "/guides/cricket"]);
assert.deepEqual(hrefs({ title: "City councillors debate proposals", relatedHeadlines: ["Netflix has a new show"] }), []);
assert.deepEqual(hrefs({ title: "City councillors debate proposals", relatedHeadlines: ["Market leader announces a change"] }), []);
assert.deepEqual(hrefs({ relatedHeadlines: ["Sensex gains in early trade", "Nifty ends the session higher"] }), ["/finance", "/moneyverse"]);
assert.deepEqual(hrefs({ title: "Operators repair a painting", categories: ["latest"] }), []);
assert.deepEqual(hrefs({ title: "City councillors debate proposals", relatedHeadlines: ["Sensex gains", "Sensex gains!"] }), []);

assert.equal(getNewsRecommendationCategory("Sensex falls in early trading"), "business");
assert.equal(getNewsRecommendationCategory("OTT release announced"), "entertainment");
assert.equal(getNewsRecommendationCategory("Premier League football fixtures"), "sports");
assert.equal(getNewsRecommendationCategory("Vande Bharat Express timetable"), undefined);

const rankedPopular = ["/tools/ifsc-finder", "/not-a-tool", "/tools/ifsc-finder", "/tools/pnr-status", "/tools/merge-pdf"];
const popularityHrefs = (paths: string[], disabled: string[] = []) =>
  getPopularFallbackTools(paths, new Set(disabled)).map(({ href }) => href);
assert.deepEqual(popularityHrefs(rankedPopular), ["/tools/ifsc-finder", "/tools/pnr-status", "/tools/merge-pdf"]);
assert.deepEqual(popularityHrefs(rankedPopular, ["/tools/pnr-status", "/tools/merge-pdf"]), [
  "/tools/ifsc-finder", "/tools/compress-pdf", "/tools/docverse/compress-image-20kb",
]);
const directoryPaths = new Set(directoryTools.map(({ path }) => path));
assert.ok(popularityHrefs([]).every((path) => directoryPaths.has(path)));
assert.ok(popularityHrefs([], popularityHrefs([])).every((path) => directoryPaths.has(path)));
assert.deepEqual(popularityHrefs([], [...directoryPaths]), [TOOLS_DIRECTORY_RECOMMENDATION.href]);

console.log("Verified topic ranking, locale terms, popular fallbacks, disabled paths and deduplication.");
