"use client";

import * as React from "react";
import { Sparkles, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function RazorpayAiGate({
  onUnlocked,
  className,
}: {
  onUnlocked?: () => void;
  className?: string;
}) {
  const [busy, setBusy] = React.useState(false);

  async function startCheckout() {
    if (busy) return;
    setBusy(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error("Could not load Razorpay checkout. Check your connection.");
        return;
      }

      const orderRes = await fetch("/api/payments/razorpay/order", { method: "POST" });
      const order = (await orderRes.json()) as {
        ok?: boolean;
        alreadyUnlocked?: boolean;
        orderId?: string;
        amount?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      };

      if (order.alreadyUnlocked) {
        toast.success("AI Pass is already active on your account!");
        onUnlocked?.();
        return;
      }

      if (!orderRes.ok || !order.orderId || !order.keyId) {
        toast.error(order.error || "Could not start payment.");
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "ContentVerse India",
        description: "AI Writing Assist & AI Article Pass (₹499)",
        order_id: order.orderId,
        theme: { color: "#7c3aed" },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          const verifyData = (await verifyRes.json()) as { ok?: boolean; error?: string };
          if (!verifyRes.ok || !verifyData.ok) {
            toast.error(verifyData.error || "Payment verification failed.");
            return;
          }
          toast.success("Payment successful! AI Writing Assist & Article Writer unlocked.");
          onUnlocked?.();
        },
      });
      rzp.open();
    } catch {
      toast.error("Could not start Razorpay checkout.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className ?? "rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 space-y-2.5"}>
      <div className="flex items-start gap-2.5">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
        <div className="text-xs leading-relaxed">
          <p className="font-semibold text-foreground">AI Writing &amp; Article Pass — ₹499</p>
          <p className="text-muted-foreground">
            Manual writing is 100% free. Unlock AI Writing Assist &amp; AI Article Generation with a one-time ₹499 pass.
          </p>
        </div>
      </div>
      <Button type="button" size="sm" onClick={startCheckout} disabled={busy} className="w-full gap-1.5">
        <Sparkles className="h-3.5 w-3.5" />
        {busy ? "Opening Razorpay…" : "Unlock AI for ₹499"}
      </Button>
    </div>
  );
}
