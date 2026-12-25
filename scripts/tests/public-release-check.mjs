import { performance } from "node:perf_hooks";

const origin = new URL(process.argv[2] || "http://127.0.0.1:3000").origin;
const full = process.argv.includes("--seo");
const core = [
  "/", "/tools", "/shaadiverse", "/tools/resume-maker", "/tools/emi-calculator", "/tools/compress-pdf",
  "/tools/docverse/pdf-text-extract", "/tools/docverse/pdf-watermark",
  "/tools/docverse/photo-signature-merge", "/tools/docverse/compress-image-20kb",
];
const utilityCohort = [
  ...core.slice(1), "/tools/age-calculator", "/tools/split-pdf", "/tools/images-to-pdf",
  "/tools/docverse/exam-documents", "/tools/docverse/compress-image-50kb",
  "/tools/docverse/passport-photo", "/tools/docverse/stamp-size-photo",
  "/tools/education/attendance-calculator", "/tools/business/marketplace-seller-payout",
  "/tools/business/invoice-generator", "/hi/tools", "/hi/tools/docverse/compress-image-20kb",
  "/hi/tools/docverse/exam-documents",
];
const assets = new Set();
const pages = new Map();
let failures = 0;

function log(check, path, details, pass) {
  if (!pass) failures += 1;
  console.log(JSON.stringify({ timestamp: new Date().toISOString(), origin, check, path, pass, ...details }));
}

async function fetchText(path) {
  const start = performance.now();
  const response = await fetch(new URL(path, origin), {
    signal: AbortSignal.timeout(12_000),
    headers: { "user-agent": full ? "Googlebot" : "ContentVerse public release check" },
    redirect: "manual",
  });
  const ttfbMs = Math.round(performance.now() - start);
  return { response, text: await response.text(), ttfbMs };
}

function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name.toLowerCase(), value]));
}

for (const path of full ? utilityCohort : core) {
  try {
    const { response, text, ttfbMs } = await fetchText(path);
    const contentType = response.headers.get("content-type") || "";
    const hasHeading = /<h1(?:\s|>)/i.test(text);
    log("page", path, { status: response.status, ttfbMs, hasHeading },
      response.status === 200 && contentType.includes("text/html") && hasHeading);
    if (!response.ok) continue;
    const links = Array.from(text.matchAll(/<link\b[^>]*>/gi), ([tag]) => attrs(tag));
    const canonical = links.find((link) => link.rel === "canonical")?.href;
    const alternates = links.filter((link) => link.rel === "alternate" && link.hreflang && link.href);
    const robots = Array.from(text.matchAll(/<meta\b[^>]*>/gi), ([tag]) => attrs(tag))
      .find((meta) => meta.name?.toLowerCase() === "robots")?.content;
    pages.set(path, { canonical, alternates });
    if (full) {
      log("canonical", path, { canonical, robots },
        Boolean(canonical) && new URL(canonical, origin).pathname === path &&
        !/\bnoindex\b/i.test(`${robots || ""} ${response.headers.get("x-robots-tag") || ""}`));
    } else {
      for (const [, src] of text.matchAll(/<script\b[^>]*\bsrc="(\/_next\/static\/[^"]+\.js)"/gi)) {
        assets.add(src);
      }
      for (const [, href] of text.matchAll(/<link\b[^>]*\bhref="(\/_next\/static\/[^"]+\.css)"/gi)) {
        assets.add(href);
      }
      const upload = text.match(/\/uploads\/[A-Za-z0-9._-]+\.(?:avif|gif|jpe?g|png|webp)/i)?.[0];
      if (upload) assets.add(upload);
    }
  } catch (error) {
    log("page", path, { error: error.message }, false);
  }
}

if (full) {
  for (const [path, { alternates }] of pages) {
    for (const alternate of alternates) {
      if (alternate.hreflang.toLowerCase() === "x-default") continue;
      const targetPath = new URL(alternate.href, origin).pathname;
      if (targetPath === path || !utilityCohort.includes(targetPath)) continue;
      const target = pages.get(targetPath);
      log("hreflang", path, { target: targetPath }, Boolean(target?.alternates.some((item) =>
        new URL(item.href, origin).pathname === path,
      )));
    }
  }
  try {
    const { response, text } = await fetchText("/tools-sitemap.xml");
    for (const path of utilityCohort) {
      const canonical = pages.get(path)?.canonical;
      log("sitemap", path, { canonical }, Boolean(response.ok && canonical && text.includes(`<loc>${canonical}</loc>`)));
    }
  } catch (error) {
    log("sitemap", "/tools-sitemap.xml", { error: error.message }, false);
  }
} else {
  log("asset-links", "/_next/static", { count: assets.size }, assets.size > 0);
  for (const path of assets) {
    try {
      const { response, text, ttfbMs } = await fetchText(path);
      const contentType = response.headers.get("content-type") || "";
      const isCss = path.endsWith(".css");
      const isUpload = path.startsWith("/uploads/");
      const typeOk = isCss
        ? /text\/css/i.test(contentType)
        : isUpload
          ? /^image\//i.test(contentType)
          : /(?:java|ecma)script/i.test(contentType);
      log("asset", path, { status: response.status, ttfbMs, contentType },
        response.status === 200 && typeOk && text.length > 0);
    } catch (error) {
      log("asset", path, { error: error.message }, false);
    }
  }
}

process.exitCode = failures ? 1 : 0;
