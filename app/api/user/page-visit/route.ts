import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    const body = await req.json();
    const path = typeof body.path === "string" ? body.path.slice(0, 500) : "/";
    const sessionId = typeof body.sessionId === "string" ? body.sessionId.slice(0, 64) : "";
    const referrer = typeof body.referrer === "string" ? body.referrer.slice(0, 500) : null;
    const duration = typeof body.duration === "number" && Number.isFinite(body.duration)
      ? Math.min(2_147_483_647, Math.max(0, Math.round(body.duration)))
      : 0;

    if (!sessionId) {
      return NextResponse.json({ ok: false, error: "missing sessionId" }, { status: 400 });
    }

    const data = { userId: session.sub, sessionId, path, referrer, duration };
    if (body.visitId === undefined) {
      await prisma.userPageVisit.create({ data });
    } else {
      const id = body.visitId;
      if (typeof id !== "string" || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) {
        return NextResponse.json({ ok: false, error: "invalid visitId" }, { status: 400 });
      }
      if (body.userId !== session.sub) {
        return NextResponse.json({ ok: false }, { status: 403 });
      }

      // Arrival and departure can reach the server in either order.
      await prisma.userPageVisit.createMany({ data: { ...data, id }, skipDuplicates: true });
      if (duration > 0) {
        await prisma.userPageVisit.updateMany({
          where: { id, userId: session.sub, sessionId, path, duration: { lt: duration } },
          data: { duration },
        });
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
