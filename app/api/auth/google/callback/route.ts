import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  exchangeGoogleCode,
  fetchGoogleProfile,
  deriveUsername,
  type GoogleProfile,
} from "@/lib/auth/google";
import { persistGoogleUser } from "@/lib/auth/google-user";
import { isDatabaseConfigured } from "@/lib/prisma";
import { signSession, setSessionCookie, getCurrentUser, type SessionUser } from "@/lib/auth";
import { resolveSessionRole } from "@/lib/auth/resolve-session-role";
import { getAppUrl } from "@/lib/app-url";
import {
  ADSENSE_OAUTH_STATE_COOKIE,
  ADSENSE_OAUTH_STATE_PREFIX,
  saveAdSenseRefreshToken,
} from "@/lib/adsense/reporting";

export const runtime = "nodejs";

const OAUTH_STATE_COOKIE = "cv_oauth_state";

async function handleAdSenseCallback(code: string | null, stateParam: string, oauthError: string | null) {
  const destination = new URL("/admin/monetization", getAppUrl());
  const jar = await cookies();
  const expected = jar.get(ADSENSE_OAUTH_STATE_COOKIE)?.value;
  jar.delete(ADSENSE_OAUTH_STATE_COOKIE);

  const user = await getCurrentUser();
  const role = user && (await resolveSessionRole(user));
  if (!user || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    destination.searchParams.set("adsense", "admin_required");
    return NextResponse.redirect(destination);
  }
  if (!expected || stateParam !== `${ADSENSE_OAUTH_STATE_PREFIX}${expected}`) {
    destination.searchParams.set("adsense", "state_mismatch");
    return NextResponse.redirect(destination);
  }
  if (oauthError || !code) {
    destination.searchParams.set("adsense", oauthError === "access_denied" ? "access_denied" : "missing_code");
    return NextResponse.redirect(destination);
  }

  try {
    const result = await saveAdSenseRefreshToken(code, user.sub);
    destination.searchParams.set("adsense", result.ok ? "connected" : "connection_failed");
  } catch (error) {
    console.error("[adsense-oauth] connection failed:", error instanceof Error ? error.message : "unknown error");
    destination.searchParams.set("adsense", "connection_failed");
  }
  return NextResponse.redirect(destination);
}

function fail(reason: string) {
  const url = new URL("/auth/sign-in", getAppUrl());
  url.searchParams.set("error", reason);
  return NextResponse.redirect(url);
}

type DbRole = SessionUser["role"];

function sessionFromGoogleProfile(
  sub: string,
  role: DbRole,
  profile: GoogleProfile,
  username?: string
): Omit<SessionUser, "iat" | "exp"> {
  return {
    sub,
    role,
    email: profile.email,
    username: username || deriveUsername(profile),
    name: profile.name || profile.given_name || undefined,
    image: profile.picture || undefined,
  };
}

function sessionFromDbUser(
  user: {
    id: string;
    email: string;
    username: string;
    role: string;
    name: string | null;
    image: string | null;
  },
  profile: GoogleProfile
): Omit<SessionUser, "iat" | "exp"> {
  return {
    sub: user.id,
    email: user.email,
    username: user.username,
    role: user.role as DbRole,
    name: user.name || profile.name || profile.given_name || undefined,
    image: user.image || profile.picture || undefined,
  };
}

async function signInAndRedirect(
  session: Omit<SessionUser, "iat" | "exp">,
  next: string
) {
  const token = await signSession(session);
  await setSessionCookie(token);
  return NextResponse.redirect(new URL(next, getAppUrl()));
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const stateParam = searchParams.get("state");

  if (stateParam?.startsWith(ADSENSE_OAUTH_STATE_PREFIX)) {
    return handleAdSenseCallback(code, stateParam, searchParams.get("error"));
  }

  if (!code || !stateParam) return fail("missing_code");

  const jar = await cookies();
  const expected = jar.get(OAUTH_STATE_COOKIE)?.value;
  jar.delete(OAUTH_STATE_COOKIE);

  const [csrf, encodedNext] = stateParam.split("|");
  if (!expected || expected !== csrf) return fail("state_mismatch");
  const next = encodedNext ? decodeURIComponent(encodedNext) : "/dashboard";

  let profile: GoogleProfile;
  try {
    const tokens = await exchangeGoogleCode(code);
    profile = await fetchGoogleProfile(tokens.access_token);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error("[google-oauth] exchange failed:", msg);
    return fail("google_exchange_failed");
  }

  if (!profile.email) return fail("no_email");

  if (isDatabaseConfigured()) {
    try {
      const { user, isNew } = await persistGoogleUser(profile);
      if (user.banned) {
        return fail("account_inactive");
      }
      if (isNew) {
        const { welcomeNewUser } = await import("@/lib/notifications/welcome-user");
        void welcomeNewUser({
          userId: user.id,
          email: user.email,
          name: user.name,
        });
      }
      return signInAndRedirect(sessionFromDbUser(user, profile), next);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("[google-oauth] DB persist failed, JWT fallback:", msg);
    }
  }

  return signInAndRedirect(
    sessionFromGoogleProfile(`google:${profile.id}`, "USER", profile),
    next
  );
}
