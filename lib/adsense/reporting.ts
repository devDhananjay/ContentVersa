import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { readSettingJson } from "@/lib/admin/expansion-store";
import { getAppUrl } from "@/lib/app-url";
import { normalizeAdSenseClientId } from "@/lib/adsense";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

const TOKEN_URL = "https://oauth2.googleapis.com/token";
const ADSENSE_API = "https://adsense.googleapis.com/v2";
const SETTING_KEY = "platform.adsense.reporting-oauth";
export const ADSENSE_OAUTH_STATE_COOKIE = "cv_adsense_oauth_state";
export const ADSENSE_OAUTH_STATE_PREFIX = "adsense.";
export const ADSENSE_READONLY_SCOPE = "https://www.googleapis.com/auth/adsense.readonly";

type StoredConnection = { refreshToken?: string; connectedAt?: string };

export type AdSenseReportMetric = {
  label: string;
  value: string;
};

export type AdSenseReportingStatus =
  | { state: "not-connected"; message: string }
  | { state: "error"; message: string }
  | {
      state: "connected";
      account: string;
      startDate: string;
      endDate: string;
      metrics: AdSenseReportMetric[];
    };

export function adsensePublisherId(override?: string | null) {
  return (
    normalizeAdSenseClientId(process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID) ||
    normalizeAdSenseClientId(process.env.NEXT_PUBLIC_ADSENSE_CLIENT) ||
    normalizeAdSenseClientId(override)
  );
}

export function adsenseOAuthRedirectUri() {
  // Reuse the Google sign-in callback, which is already registered for this OAuth client.
  return `${getAppUrl()}/api/auth/google/callback`;
}

function oauthClient() {
  const clientId = process.env.GOOGLE_ADSENSE_CLIENT_ID?.trim() || process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_ADSENSE_CLIENT_SECRET?.trim() || process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

function encryptionKey() {
  const secret = oauthClient()?.clientSecret;
  if (!secret) return null;
  return createHash("sha256").update(`adsense-reporting:${secret}`).digest();
}

function encryptToken(token: string) {
  const key = encryptionKey();
  if (!key) throw new Error("Google OAuth client is not configured");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1.${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

function decryptToken(value: string) {
  const key = encryptionKey();
  const [version, iv, tag, encrypted] = value.split(".");
  if (!key || version !== "v1" || !iv || !tag || !encrypted) return null;
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(encrypted, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    return null;
  }
}

async function storedRefreshToken() {
  const stored = await readSettingJson<StoredConnection>(SETTING_KEY, {});
  if (stored.refreshToken) {
    const decrypted = decryptToken(stored.refreshToken);
    if (decrypted) return decrypted;
  }
  return process.env.GOOGLE_ADSENSE_REFRESH_TOKEN?.trim() || null;
}

export async function hasAdSenseReportingCredentials() {
  return Boolean(oauthClient() && (await storedRefreshToken()));
}

export function buildAdSenseAuthUrl(state: string) {
  const client = oauthClient();
  if (!client) return null;
  const params = new URLSearchParams({
    client_id: client.clientId,
    redirect_uri: adsenseOAuthRedirectUri(),
    response_type: "code",
    access_type: "offline",
    prompt: "consent",
    scope: ADSENSE_READONLY_SCOPE,
    state: `${ADSENSE_OAUTH_STATE_PREFIX}${state}`,
    include_granted_scopes: "true",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function saveAdSenseRefreshToken(code: string, actorId: string) {
  const client = oauthClient();
  if (!client) return { ok: false, message: "Google OAuth client is not configured." };
  if (!isDatabaseConfigured()) return { ok: false, message: "Database is not configured." };

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: client.clientId,
      client_secret: client.clientSecret,
      redirect_uri: adsenseOAuthRedirectUri(),
      grant_type: "authorization_code",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const payload = (await response.json().catch(() => ({}))) as {
    refresh_token?: string;
    scope?: string;
  };
  if (!response.ok) return { ok: false, message: "Google did not accept the AdSense authorization." };
  if (payload.scope && !payload.scope.split(/\s+/).includes(ADSENSE_READONLY_SCOPE)) {
    return { ok: false, message: "AdSense read permission was not granted." };
  }

  const refreshToken = payload.refresh_token || (await storedRefreshToken());
  if (!refreshToken) return { ok: false, message: "Google did not return a refresh token. Try connecting again." };

  await prisma.siteSetting.upsert({
    where: { key: SETTING_KEY },
    create: {
      key: SETTING_KEY,
      valueJson: { refreshToken: encryptToken(refreshToken), connectedAt: new Date().toISOString(), actorId },
    },
    update: {
      valueJson: { refreshToken: encryptToken(refreshToken), connectedAt: new Date().toISOString(), actorId },
    },
  });
  return { ok: true, message: "AdSense reporting connected." };
}

async function accessToken(refreshToken: string) {
  const client = oauthClient();
  if (!client) return null;
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: client.clientId,
      client_secret: client.clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) return null;
  const payload = (await response.json()) as { access_token?: string };
  return payload.access_token || null;
}

async function adsenseGet(path: string, token: string) {
  const response = await fetch(`${ADSENSE_API}/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });
  const body = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, body };
}

function dateParts(date: Date) {
  return {
    year: String(date.getUTCFullYear()),
    month: String(date.getUTCMonth() + 1),
    day: String(date.getUTCDate()),
  };
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

type ReportHeader = { name?: string; type?: string; currencyCode?: string };
type ReportCell = { value?: string };
type ReportResponse = {
  headers?: ReportHeader[];
  totals?: { cells?: ReportCell[] };
  rows?: Array<{ cells?: ReportCell[] }>;
};

const METRICS = [
  { id: "ESTIMATED_EARNINGS", label: "Estimated earnings" },
  { id: "PAGE_VIEWS", label: "Page views" },
  { id: "IMPRESSIONS", label: "Impressions" },
  { id: "CLICKS", label: "Clicks" },
  { id: "PAGE_VIEWS_RPM", label: "Page RPM" },
];

function formatMetric(header: ReportHeader | undefined, raw: string | undefined) {
  if (raw === undefined || raw === "") return "—";
  const value = Number(raw);
  if (!Number.isFinite(value)) return raw;
  if (header?.type === "METRIC_CURRENCY") {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: header.currencyCode || "USD",
        maximumFractionDigits: 2,
      }).format(value);
    } catch {
      return value.toFixed(2);
    }
  }
  if (header?.type === "METRIC_DECIMAL" || header?.type === "METRIC_RATIO") {
    return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(value);
  }
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
}

export async function getAdSenseReportingStatus(): Promise<AdSenseReportingStatus> {
  if (!oauthClient()) {
    return { state: "not-connected", message: "Google OAuth client is not configured." };
  }
  const refreshToken = await storedRefreshToken();
  if (!refreshToken) {
    return {
      state: "not-connected",
      message: "Connect the AdSense account that owns this publisher ID to load live reports.",
    };
  }

  try {
    const token = await accessToken(refreshToken);
    if (!token) {
      return { state: "error", message: "Google rejected the saved AdSense authorization. Connect the account again." };
    }

    const accountsResponse = await adsenseGet("accounts", token);
    if (!accountsResponse.ok) {
      const reason = accountsResponse.status === 403
        ? "AdSense Management API access was denied. Enable the API in Google Cloud and allow the AdSense read permission."
        : `AdSense account lookup failed (${accountsResponse.status}).`;
      return { state: "error", message: reason };
    }

    const accounts = ((accountsResponse.body as { accounts?: Array<{ name?: string; displayName?: string }> }).accounts || [])
      .filter((account) => account.name?.startsWith("accounts/"));
    const publisher = adsensePublisherId()?.replace(/^ca-/, "");
    const account = accounts.find((item) => publisher && item.name === `accounts/${publisher}`) || accounts[0];
    if (!account?.name) {
      return { state: "error", message: "The connected Google account has no AdSense account." };
    }

    const end = new Date();
    end.setUTCDate(end.getUTCDate() - 1);
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 27);
    const startParts = dateParts(start);
    const endParts = dateParts(end);
    const query = new URLSearchParams({
      dateRange: "CUSTOM",
      "startDate.year": startParts.year,
      "startDate.month": startParts.month,
      "startDate.day": startParts.day,
      "endDate.year": endParts.year,
      "endDate.month": endParts.month,
      "endDate.day": endParts.day,
      reportingTimeZone: "ACCOUNT_TIME_ZONE",
    });
    for (const metric of METRICS) query.append("metrics", metric.id);

    const reportResponse = await adsenseGet(`${account.name}/reports:generate?${query.toString()}`, token);
    if (!reportResponse.ok) {
      return { state: "error", message: `AdSense report request failed (${reportResponse.status}).` };
    }

    const report = reportResponse.body as ReportResponse;
    const cells = report.totals?.cells || report.rows?.[0]?.cells || [];
    const metrics = METRICS.map((metric, index) => {
      const headerIndex = report.headers?.findIndex((header) => header.name === metric.id) ?? -1;
      const cellIndex = headerIndex >= 0 ? headerIndex : index;
      return {
        label: metric.label,
        value: formatMetric(report.headers?.[cellIndex], cells[cellIndex]?.value),
      };
    });

    return {
      state: "connected",
      account: account.displayName || account.name,
      startDate: isoDate(start),
      endDate: isoDate(end),
      metrics,
    };
  } catch {
    return { state: "error", message: "AdSense reporting could not be reached." };
  }
}
