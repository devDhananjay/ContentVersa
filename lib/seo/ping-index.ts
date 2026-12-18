/**
 * Notify participating search engines when a canonical page changes.
 */

import { SITE } from "@/lib/seo";

const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY?.trim() || "cv-india-news-indexnow-key";

export function indexNowKey(): string {
  return INDEXNOW_KEY;
}

/** Absolute public key file URL required by IndexNow. */
export function indexNowKeyLocation(): string {
  return `${SITE.url}/${INDEXNOW_KEY}.txt`;
}

export async function pingIndexNow(urls: string[]): Promise<void> {
  const site = new URL(SITE.url);
  const list = [...new Set(urls.flatMap((value) => {
    try {
      const url = new URL(value.trim());
      if (url.origin !== site.origin || url.search || url.hash || url.username || url.password) return [];
      return [url.href];
    } catch {
      return [];
    }
  }))].slice(0, 100);
  if (!list.length) return;

  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: site.host,
      key: INDEXNOW_KEY,
      keyLocation: indexNowKeyLocation(),
      urlList: list,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`IndexNow returned HTTP ${res.status}.`);
  console.log(`[indexnow] HTTP ${res.status} for ${list.length} URL(s)`);
}

export async function notifySearchEnginesOfUrls(urls: string[]): Promise<void> {
  try {
    await pingIndexNow(urls);
  } catch (err) {
    console.warn("[seo-ping]", err);
  }
}
