import { NextResponse } from "next/server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { isDatabaseConfigured, isDbUnavailable, prisma } from "@/lib/prisma";
import { signSession, setSessionCookie } from "@/lib/auth";

const Schema = z.object({
  name: z.string().min(2),
  username: z.string().min(3).regex(/^[a-zA-Z0-9_-]+$/),
  email: z.string().email(),
  password: z.string().min(8),
  ref: z.string().optional(),
});

export async function POST(req: Request) {
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ error: "Sign up is temporarily unavailable" }, { status: 503 });
    }
    const { name, password, ref } = parsed.data;
    const username = parsed.data.username.toLowerCase();
    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: { equals: email, mode: "insensitive" } }, { username: { equals: username, mode: "insensitive" } }] },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Email or username already taken" },
        { status: 409 }
      );
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        name,
        username,
        password: passwordHash,
        profile: { create: {} },
        wallet: { create: {} },
      },
    });
    const { applyReferralOnSignup } = await import("@/lib/referral");
    void applyReferralOnSignup(user.id, ref);
    const { welcomeNewUser } = await import("@/lib/notifications/welcome-user");
    void welcomeNewUser({
      userId: user.id,
      email: user.email,
      name: user.name,
    });
    const token = await signSession({
      sub: user.id,
      email: user.email,
      username: user.username,
      role: "USER",
      name: user.name || undefined,
    });
    await setSessionCookie(token);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json({ error: "Email or username already taken" }, { status: 409 });
    }
    if (isDbUnavailable(err)) {
      return NextResponse.json({ error: "Sign up is temporarily unavailable" }, { status: 503 });
    }
    return NextResponse.json({ error: "Sign up failed" }, { status: 500 });
  }
}
