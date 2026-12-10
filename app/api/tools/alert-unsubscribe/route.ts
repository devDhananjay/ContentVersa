import { NextResponse } from "next/server";
import { StorageUnavailableError, unsubscribeAlertByToken } from "@/lib/tools/alerts-store";

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") || "";
  if (!token) {
    return NextResponse.json({ error: "Missing unsubscribe token." }, { status: 400 });
  }
  try {
    const result = await unsubscribeAlertByToken(token);
    if (!result.found) {
      return NextResponse.json({ error: "Subscription not found or invalid token." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, topic: result.topic });
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    return NextResponse.json({ error: "Could not process unsubscribe request." }, { status: 500 });
  }
}
