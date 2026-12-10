import { cache } from "react";
import { cookies } from "next/headers";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL,
  verifySession,
  type SessionUser,
} from "@/lib/auth/session-token";

export { signSession, verifySession, type SessionUser } from "@/lib/auth/session-token";

export async function setSessionCookie(token: string) {
  const jar = await cookies();
  jar.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

export async function clearSessionCookie() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function readSessionCookie(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySession(token);
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await readSessionCookie();
  if (!session || !isDatabaseConfigured()) return session;

  return safeDbQuery(null, async () => {
    const banned = await prisma.user.findFirst({
      where: { banned: true, OR: [{ id: session.sub }, { email: session.email }] },
      select: { id: true },
    });
    return banned ? null : session;
  }, "active session");
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}

export async function requireRole(
  roles: SessionUser["role"][]
): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) throw new Error("FORBIDDEN");
  return user;
}
