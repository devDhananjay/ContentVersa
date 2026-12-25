"use client";

import * as React from "react";
import { Check, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

const FEATURES = [
  "Full AI Article Generator from a single title",
  "AI Writing Assist (SEO Title, Excerpt, Tags, Ideas & Expand)",
  "AI Cover Image Generator for articles",
  "30 days unlimited AI studio access (cancel anytime)",
];

export function AiPlanModal({
  open,
  onOpenChange,
  onUnlocked,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUnlocked?: () => void;
}) {
  const [busy, setBusy] = React.useState(false);

  async function startCheckout() {
    if (busy) return;
    setBusy(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        toast.error("Could not load Razorpay checkout. Please try again.");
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
        toast.success("Your ₹499/month AI Pro plan is already active!");
        onOpenChange(false);
        onUnlocked?.();
        return;
      }

      if (!orderRes.ok || !order.orderId || !order.keyId) {
        toast.error(order.error || "Could not start checkout.");
        return;
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "ContentVerse India",
        description: "AI Pro Monthly Plan (₹499/month)",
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
          toast.success("Welcome to ContentVerse AI Pro! Generating now…");
          onOpenChange(false);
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md overflow-hidden border-violet-500/30 p-0">
        <div className="bg-gradient-to-br from-violet-600/20 via-fuchsia-500/10 to-amber-500/10 px-6 pt-6 pb-5 border-b border-border/60">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-300 mb-3">
            <Crown className="h-3.5 w-3.5" />
            ContentVerse AI Pro
          </div>
          <DialogHeader className="text-left space-y-1.5">
            <DialogTitle className="font-display text-2xl font-extrabold tracking-tight flex items-baseline gap-2">
              <span>₹499</span>
              <span className="text-sm font-medium text-muted-foreground">/ month</span>
            </DialogTitle>
            <DialogDescription className="text-sm">
              Unlock full AI Article Writing &amp; AI Writing Assist for 30 days.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-5">
          <ul className="space-y-2.5 text-sm">
            {FEATURES.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                  <Check className="h-3 w-3" />
                </span>
                <span className="text-foreground/90">{feat}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>
              Writing &amp; publishing articles manually is always <strong className="text-foreground">100% free</strong>.
            </span>
          </div>

          <div className="space-y-2">
            <Button
              type="button"
              onClick={startCheckout}
              disabled={busy}
              className="w-full h-11 font-semibold gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg"
            >
              <Sparkles className="h-4 w-4" />
              {busy ? "Opening Razorpay…" : "Subscribe ₹499/month with Razorpay"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="w-full text-xs text-muted-foreground"
            >
              Continue writing manually for free
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
