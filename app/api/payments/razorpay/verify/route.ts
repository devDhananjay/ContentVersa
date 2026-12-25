import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { resolveUserId } from "@/lib/auth/resolve-user-id";
import {
  AI_PASS_AMOUNT_PAISE,
  grantAiPass,
  verifyRazorpaySignature,
} from "@/lib/payments/razorpay";

const Schema = z.object({
  razorpay_order_id: z.string().min(5),
  razorpay_payment_id: z.string().min(5),
  razorpay_signature: z.string().min(10),
});

export async function POST(req: Request) {
  try {
    const session = await requireUser();
    const userId = await resolveUserId(session);
    if (!userId) {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }

    const body = Schema.parse(await req.json());
    const valid = verifyRazorpaySignature({
      orderId: body.razorpay_order_id,
      paymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    });

    if (!valid) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    await grantAiPass(userId, {
      orderId: body.razorpay_order_id,
      paymentId: body.razorpay_payment_id,
      amountPaise: AI_PASS_AMOUNT_PAISE,
    });

    return NextResponse.json({ ok: true, unlocked: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid payment payload" }, { status: 400 });
    }
    if (err instanceof Error && err.message === "UNAUTHENTICATED") {
      return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    }
    console.error("[razorpay verify]", err);
    return NextResponse.json(
      { error: "Could not verify payment" },
      { status: 500 }
    );
  }
}
