import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { resolveSessionRole } from "@/lib/auth/resolve-session-role";
import {
  ADSENSE_OAUTH_STATE_COOKIE,
  buildAdSenseAuthUrl,
} from "@/lib/adsense/reporting";
import { getAppUrl } from "@/lib/app-url";

export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  const role = user && (await resolveSessionRole(user));
  if (!user || (role !== "ADMIN" && role !== "SUPER_ADMIN")) {
    return NextResponse.redirect(new URL("/auth/sign-in?next=/admin/monetization", getAppUrl()));
  }

  const state = crypto.randomUUID().replace(/-/g, "");
  const url = buildAdSenseAuthUrl(state);
  if (!url) {
    return NextResponse.redirect(new URL("/admin/monetization?adsense=oauth_client_missing", getAppUrl()));
  }

  const jar = await cookies();
  jar.set(ADSENSE_OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 10,
  });

  return NextResponse.redirect(url);
}
