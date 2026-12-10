import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "dev-secret-change-me-please-change-me-please"
);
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
    .sign(SECRET);
}

export async function verifySession(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as SessionUser;
  } catch {
    return null;
  }
}
