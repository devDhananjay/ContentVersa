import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { importPKCS8, SignJWT } from "jose";
import { unstable_cache } from "next/cache";
import { z } from "zod";

const DEFAULT_PROPERTY = "https://contentverse.co.in/";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const statsSchema = z.object({
  impressions: z.number().int().nonnegative(),
  clicks: z.number().int().nonnegative(),
});
const snapshotSchema = z.object({
  startDate: dateSchema,
  endDate: dateSchema,
  pages: z.record(z.string().url(), statsSchema),
});
const credentialsSchema = z.object({ client_email: z.string().email(), private_key: z.string().min(1) });

function credentials() {
  try {
    const json = process.env.GSC_SERVICE_ACCOUNT_JSON?.trim();
    const result = credentialsSchema.safeParse(json ? JSON.parse(json) : {
      client_email: process.env.GSC_CLIENT_EMAIL?.trim(),
      private_key: process.env.GSC_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    });
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}

export function isSearchConsoleConfigured() {
  return credentials() !== null;
}

export function searchConsoleProperty() {
  return process.env.GSC_SITE_URL?.trim() || DEFAULT_PROPERTY;
}

let token: { value: string; expiresAt: number } | undefined;
let tokenRequest: Promise<string> | undefined;

async function fetchAccessToken() {
  const account = credentials();
  if (!account) throw new Error("Search Console credentials are missing");
  const assertion = await new SignJWT({ scope: "https://www.googleapis.com/auth/webmasters.readonly" })
    .setProtectedHeader({ alg: "RS256" })
    .setIssuer(account.client_email)
    .setAudience(TOKEN_URL)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(await importPKCS8(account.private_key, "RS256"));
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Search Console token exchange failed (${response.status})`);
  const result = z.object({ access_token: z.string(), expires_in: z.number().positive() }).parse(await response.json());
  token = { value: result.access_token, expiresAt: Date.now() + result.expires_in * 1000 };
  return token.value;
}

function accessToken() {
  if (token && token.expiresAt > Date.now() + 60_000) return Promise.resolve(token.value);
  tokenRequest ??= fetchAccessToken().finally(() => { tokenRequest = undefined; });
  return tokenRequest;
}

export type SearchRange = { startDate: string; endDate: string };
type SearchQuery = SearchRange & {
  dimensions?: Array<"page" | "query">;
  pageFilter?: { operator: "equals" | "includingRegex"; expression: string };
  rowLimit: number;
  dataState?: "all" | "final";
};

const searchRowSchema = statsSchema.extend({
  keys: z.array(z.string()).default([]),
  ctr: z.number().nonnegative(),
  position: z.number().nonnegative(),
});

export type SearchRow = z.infer<typeof searchRowSchema>;

export async function querySearchConsole(property: string, query: SearchQuery): Promise<SearchRow[]> {
  const { pageFilter, ...input } = query;
  const response = await fetch(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(property)}/searchAnalytics/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      type: "web",
      dataState: "final",
      ...input,
      ...(pageFilter && { dimensionFilterGroups: [{ filters: [{ dimension: "page", ...pageFilter }] }] }),
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`Search Console report failed (${response.status})`);
  const { rows } = z.object({ rows: z.array(searchRowSchema).default([]) }).parse(await response.json());
  return rows;
}

const readSearchStats = unstable_cache(async (property: string, page: string, startDate: string, endDate: string) => {
  const rows = await querySearchConsole(property, {
    startDate, endDate, pageFilter: { operator: "equals", expression: page }, rowLimit: 1,
  });
  return rows.at(0) ?? null;
}, ["search-console-tool-stats-v2"], { revalidate: 3600 });

export function searchConsoleToday() {
  return new Intl.DateTimeFormat("fr-CA", { timeZone: "America/Los_Angeles" }).format();
}

export function searchReportWindow(days = 28, offsetDays = 0): SearchRange {
  // Search Console dates use Pacific Time. Keep the most recent provisional days out of the window.
  const today = searchConsoleToday();
  const day = new Date(`${today}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - 3 - offsetDays);
  const endDate = day.toISOString().slice(0, 10);
  day.setUTCDate(day.getUTCDate() - days + 1);
  return { startDate: day.toISOString().slice(0, 10), endDate };
}

export async function getToolSearchPerformance(path: string) {
  const property = searchConsoleProperty();
  const page = new URL(path, property.startsWith("sc-domain:") ? `https://${property.slice(10)}` : property).href;
  const range = searchReportWindow();
  const reportUrl = new URL("https://search.google.com/search-console/performance/search-analytics");
  reportUrl.search = new URLSearchParams({ resource_id: property, page: `!${page}`, num_of_days: "28" }).toString();
  const link = reportUrl.toString();

  if (isSearchConsoleConfigured()) {
    try {
      const stats = await readSearchStats(property, page, range.startDate, range.endDate);
      return { link, stats: stats && { clicks: stats.clicks, impressions: stats.impressions }, ...range, source: stats ? "live" as const : "no-data" as const };
    } catch {
      return { link, stats: null, ...range, source: "unavailable" as const };
    }
  }

  if (process.env.NODE_ENV === "development") {
    try {
      const file = await readFile(join(process.cwd(), "secrets/gsc-tools-snapshot.json"), "utf8");
      const { startDate, endDate, pages } = snapshotSchema.parse(JSON.parse(file));
      const days = (Date.parse(endDate) - Date.parse(startDate)) / 86_400_000 + 1;
      if (days === 7 || days === 28) reportUrl.searchParams.set("num_of_days", String(days));
      const stats = Object.hasOwn(pages, page) ? pages[page] : null;
      return { link: reportUrl.toString(), stats, startDate, endDate, source: "snapshot" as const };
    } catch {
      // A local snapshot is optional.
    }
  }
  return { link, stats: null, ...range, source: "unconfigured" as const };
}
