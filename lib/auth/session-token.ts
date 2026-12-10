import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const DEV_FALLBACK_SECRET = "dev-secret-change-me-please-change-me-please";

function getJwtSecret(): Uint8Array {
  const raw = process.env.JWT_SECRET?.trim();
  if (raw && raw.length >= 16) {
    return new TextEncoder().encode(raw);
  }
  if (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PHASE !== "phase-production-build"
  ) {
    throw new Error("JWT_SECRET environment variable must be configured (min 16 chars) in production.");
  }
  return new TextEncoder().encode(raw || DEV_FALLBACK_SECRET);
}

export const SESSION_COOKIE_NAME = "cv_session";
export const SESSION_TTL = 60 * 60 * 24 * 365;

export interface SessionUser extends JWTPayload {
  sub: string;
  email: string;
  username: string;
  role:
    | "GUEST"
    | "USER"
    | "VERIFIED_CREATOR"
    | "MODERATOR"
    | "ADMIN"
    | "SUPER_ADMIN";
  name?: string;
  image?: string;
}

export async function signSession(user: Omit<SessionUser, "iat" | "exp">) {
  return new SignJWT(user as JWTPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL}s`)
    .sign(getJwtSecret());
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return payload as SessionUser;
  } catch {
    return null;
  }
}
