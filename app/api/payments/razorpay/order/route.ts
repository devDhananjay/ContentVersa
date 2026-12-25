import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { resolveUserId } from "@/lib/auth/resolve-user-id";
import {
  AI_PASS_PRICE_INR,
  createRazorpayAiOrder,
  hasAiPass,
} from "@/lib/payments/razorpay";

export async function POST() {
  try {
    const session = await requireUser();
    const userId = await resolveUserId(session);
    if (!userId) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }

    if (await hasAiPass(userId)) {
      return NextResponse.json({ ok: true, alreadyUnlocked: true });
    }

    const order = await createRazorpayAiOrder(userId);
    return NextResponse.json({
      ok: true,
      priceInr: AI_PASS_PRICE_INR,
      ...order,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }
    console.error("[razorpay order]", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not start checkout" },
      { status: 503 }
    );
  }
}
