import assert from "node:assert/strict";
import { HINDI_LEGACY_TOOL_SLUGS } from "../../lib/tools/hindi-legacy-tools";
import { TIMED_TOOL_HINDI } from "../../lib/tools/timed-tool-seo";
import { ATTENDANCE_PATH } from "../../lib/tools/education-tools";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3001").origin;
const site = "https://contentverse.co.in";
const paths = [...HINDI_LEGACY_TOOL_SLUGS.map((slug) => `/tools/${slug}`), ATTENDANCE_PATH, "/tools/text/voice-to-text", "/languageverse", ...Object.keys(TIMED_TOOL_HINDI), "/tools/docverse/pdf-preview", "/tools/docverse/remove-background"];

async function read(path: string) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(20_000) });
  assert.equal(response.status, 200, path);
  assert.equal(new URL(response.url).pathname, path, `Unexpected redirect for ${path}`);
  assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /\bnoindex\b/i, path);
  return response.text();
}

async function verify() {
  const sitemap = await read("/tools-sitemap.xml");
  for (const [oldPath, newPath] of [["/bhashaverse", "/languageverse"], ["/tools/text/hindi-voice-typing", "/tools/text/voice-to-text"]]) {
    for (const prefix of ["", "/hi"]) {
      const oldUrl = prefix + oldPath;
      const response = await fetch(origin + oldUrl + "?src=legacy", { redirect: "manual" });
      assert.ok([301, 308].includes(response.status), oldUrl);
      const destination = new URL(response.headers.get("location") ?? "/", origin);
      assert.equal(destination.pathname + destination.search, prefix + newPath + "?src=legacy");
      assert.ok(!sitemap.includes(`<loc>${site}${oldUrl}</loc>`));
    }
  }
  for (const path of paths) {
    assert.ok(sitemap.includes(`<loc>${site}${path}</loc>`), `Missing sitemap URL for ${path}`);
    assert.ok(sitemap.includes(`<loc>${site}/hi${path}</loc>`), `Missing Hindi sitemap URL for ${path}`);
    for (const prefix of ["", "/hi"]) {
      const currentPath = prefix + path;
      const html = await read(currentPath);
      const links = html.match(/<link\b[^>]*>/gi) ?? [];
      assert.equal(links.find((tag) => tag.includes('rel="canonical"'))?.match(/href="([^"]+)"/)?.[1], site + currentPath);
      assert.doesNotMatch(html.match(/<meta\b[^>]*name="robots"[^>]*>/i)?.[0] ?? "", /\bnoindex\b/i, currentPath);
      for (const [language, alternate] of [["en-IN", path], ["hi-IN", "/hi" + path], ["x-default", path]]) {
        const link = links.find((tag) => tag.toLowerCase().includes(`hreflang="${language.toLowerCase()}"`));
        assert.equal(link?.match(/href="([^"]+)"/)?.[1], site + alternate, `${currentPath} ${language}`);
      }
      if (prefix === "/hi") {
        assert.match(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? "", /\p{Script=Devanagari}/u, currentPath);
        assert.match(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "", /\p{Script=Devanagari}/u, currentPath);
      }
    }
  }
  console.log(`Passed localized SEO checks for ${paths.length} English and Hindi route pairs.`);
}

void verify();
