import { NextResponse, type NextRequest } from "next/server";
import { verifySession, SESSION_COOKIE_NAME } from "@/lib/auth/session-token";
import {
  LOCALE_COOKIE,
  LOCALE_HEADER,
  localeFromPathname,
  stripLocalePrefix,
  type AppLocale,
} from "@/lib/i18n/config";

const PROTECTED = ["/dashboard", "/admin"];

// Demo mode is strictly opt-in for non-production environments (DEMO_MODE=1).
// Production builds always enforce session authentication on protected routes.
const DEMO_MODE =
  process.env.NODE_ENV !== "production" && process.env.DEMO_MODE === "1";

type DynamicRedirect = { source: string; destination: string; code: number };
let redirectCache: { at: number; rules: DynamicRedirect[] } | null = null;
let redirectRefresh: Promise<DynamicRedirect[]> | null = null;
let redirectRetryAfter = 0;

async function getDynamicRedirects(port: string): Promise<DynamicRedirect[]> {
  const now = Date.now();
  if (redirectCache && now - redirectCache.at < 10_000) return redirectCache.rules;
  if (now < redirectRetryAfter) return redirectCache?.rules ?? [];

  redirectRefresh ??= (async () => {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/api/seo/redirects-map`, {
        headers: { "x-cv-redirect-fetch": "1" },
        signal: AbortSignal.timeout(400),
      });
      if (!res.ok) throw new Error("Redirect refresh failed");
      const data = (await res.json()) as { rules?: DynamicRedirect[] };
      const rules = Array.isArray(data.rules) ? data.rules : [];
      redirectCache = { at: Date.now(), rules };
      return rules;
    } catch {
      redirectRetryAfter = Date.now() + 2_000;
      return redirectCache?.rules ?? [];
    } finally {
      redirectRefresh = null;
    }
  })();

  // Once loaded, a refresh should not delay regular page requests.
  return redirectCache?.rules ?? redirectRefresh;
}

function redirectBase(req: NextRequest): URL {
  const url = new URL(req.nextUrl.origin);
  const host = req.headers.get("host");
  if (host && /^(?:[\w.-]+|\[[a-f\d:]+\])(?::\d+)?$/i.test(host)) {
    const origin = `${url.protocol}//${host}`;
    if (URL.canParse(origin)) return new URL(origin);
  }
  return url;
}

function setLocaleHeaders(res: NextResponse, locale: AppLocale) {
  res.headers.set(LOCALE_HEADER, locale);
  res.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const locale = localeFromPathname(pathname);
  const stripped = stripLocalePrefix(pathname);

  // Apply dynamic admin-configured SEO redirects strictly on non-homepage, non-admin, non-API routes.
  const normPath = stripped.replace(/\/+$/, "") || "/";
  if (
    normPath !== "/" &&
    !normPath.startsWith("/api") &&
    !normPath.startsWith("/admin") &&
    !normPath.startsWith("/_next") &&
    !req.headers.get("x-cv-redirect-fetch")
  ) {
    const rules = await getDynamicRedirects(process.env.PORT || req.nextUrl.port || "3000");
    const match = rules.find((r) => r.source === normPath && r.destination !== normPath);
    if (match) {
      const targetPath = locale === "hi" && !match.destination.startsWith("/hi") ? `/hi${match.destination}` : match.destination;
      if (targetPath !== pathname && /^\/(?![\/\\])[^\\\u0000-\u0020\u007f]*$/.test(targetPath)) {
        return NextResponse.redirect(new URL(targetPath, redirectBase(req)), match.code === 302 ? 302 : 301);
      }
    }
  }

  // Forward the original URL's locale through Next.js's internal rewrite.
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set(LOCALE_HEADER, locale);
  const res = NextResponse.next({ request: { headers: requestHeaders } });
  setLocaleHeaders(res, locale);

  if (DEMO_MODE) return res;

  const needsAuth = PROTECTED.some((p) => stripped.startsWith(p));
  if (!needsAuth) return res;

  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const user = token ? await verifySession(token) : null;

  if (!user) {
    const url = new URL(locale === "hi" ? "/hi/auth/sign-in" : "/auth/sign-in", redirectBase(req));
    const notificationSettings = stripped === "/dashboard/settings" && req.nextUrl.searchParams.get("section") === "notifications";
    url.searchParams.set("next", notificationSettings ? `${pathname}?section=notifications#contentverse-notifications` : pathname);
    return NextResponse.redirect(url);
  }

  if (stripped.startsWith("/admin")) {
    const adminRoles = ["MODERATOR", "ADMIN", "SUPER_ADMIN"];
    if (!adminRoles.includes(user.role)) {
      return NextResponse.redirect(
        new URL(locale === "hi" ? "/hi/dashboard" : "/dashboard", redirectBase(req))
      );
    }
  }

  return res;
}

export const config = {
  matcher: [
    /*
     * Match all paths except static assets and Next internals.
     * Locale rewrite + auth both run here.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml|webmanifest)$).*)",
  ],
};
