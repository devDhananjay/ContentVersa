import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { isDatabaseConfigured, isDbUnavailable, prisma } from "@/lib/prisma";
import { signSession, setSessionCookie } from "@/lib/auth";

const Schema = z.object({
  email: z.string().min(1),
  password: z.string().min(6),
});

export async function POST(req: Request) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !parsed.data.email.trim()) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Sign in is temporarily unavailable" }, { status: 503 });
    }
    const { email: identifier, password } = parsed.data;
    const entered = identifier.trim();
    const field = entered.includes("@") ? "email" : "username";
    const exact = await prisma.user.findUnique({
      where: field === "email" ? { email: entered } : { username: entered },
    });
    // Older accounts may retain mixed case or have a case-variant duplicate.
    const matches = exact ? [exact] : await prisma.user.findMany({
      where: { [field]: { equals: entered, mode: "insensitive" } },
      take: 2,
    });
    const user = matches.length === 1 ? matches[0] : null;

    if (!user || !user.password) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }
    if (user.banned) {
      return NextResponse.json(
        { error: "This account is inactive. Contact support if you need access." },
        { status: 403 }
      );
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const token = await signSession({
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role as
        | "USER"
        | "ADMIN"
        | "MODERATOR"
        | "VERIFIED_CREATOR"
        | "SUPER_ADMIN"
        | "GUEST",
      name: user.name || undefined,
      image: user.image || undefined,
    });
    await setSessionCookie(token);
    return NextResponse.json({ ok: true, role: user.role });
  } catch (err) {
    if (isDbUnavailable(err)) {
      return NextResponse.json({ error: "Sign in is temporarily unavailable" }, { status: 503 });
    }
    return NextResponse.json({ error: "Sign in failed" }, { status: 500 });
  }
}
