"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Bell, BellRing, CheckCircle2, Loader2, Mail, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { useLocale } from "@/components/i18n/use-dictionary";

type AlertTopic = "job_alerts" | "exam_alerts" | "gold_price_alerts";

export function InlineAlertOptIn({
  topic,
  defaultPreference = "",
  toolSlug,
  moduleHub = "tools",
  titleEn,
  titleHi,
  descriptionEn,
  descriptionHi,
  defaultFrequency = "weekly",
}: {
  topic: AlertTopic;
  defaultPreference?: string;
  toolSlug: string;
  moduleHub?: string;
  titleEn: string;
  titleHi: string;
  descriptionEn: string;
  descriptionHi: string;
  defaultFrequency?: "daily" | "weekly";
}) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const [email, setEmail] = useState("");
  const [preference, setPreference] = useState(defaultPreference);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [unsubUrl, setUnsubUrl] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!consent || busy) return;
    setBusy(true);
    setStatus("");
    setError("");
    setUnsubUrl("");

    try {
      const res = await fetch("/api/tools/alert-subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          email,
          frequency: defaultFrequency,
          preference,
          consent: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || (isHi ? "अलर्ट सेव नहीं हो सका।" : "Could not subscribe."));
      }

      trackToolEvent("alert_signup_submitted", {
        tool_slug: toolSlug,
        module_hub: moduleHub,
        format: topic,
      });

      setStatus(
        data.duplicate
          ? isHi
            ? "आप इस विषय के लिए पहले से सब्सक्राइब हैं।"
            : "You are already subscribed to this digest."
          : isHi
            ? "अलर्ट प्राथमिकता सेव हो गई। हर ईमेल में अनसब्सक्राइब लिंक रहेगा।"
            : "Saved! Every digest includes an official source link and 1-click unsubscribe.",
      );
      if (data.unsubscribePath) setUnsubUrl(data.unsubscribePath);
      setEmail("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isHi
            ? "सेव करने में त्रुटि हुई।"
            : "Failed to save preference.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label={isHi ? titleHi : titleEn}
      className="rounded-xl border border-primary/25 bg-primary/[0.04] p-4 sm:p-5 space-y-3"
    >
      <div className="flex items-start gap-2.5">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Bell className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold">{isHi ? titleHi : titleEn}</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {isHi ? descriptionHi : descriptionEn}
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid gap-2.5 sm:grid-cols-[1.2fr_1fr_auto]">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isHi ? "आपका ईमेल (you@example.com)" : "you@example.com"}
              aria-label={isHi ? "ईमेल पता" : "Email address"}
              className="pl-9"
            />
          </div>
          <div className="relative">
            <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={preference}
              onChange={(e) => setPreference(e.target.value)}
              placeholder={isHi ? "पसंद (जैसे CDS I, Mumbai)" : "Preference (optional)"}
              aria-label={isHi ? "अलर्ट पसंद" : "Alert preference"}
              className="pl-9"
            />
          </div>
          <Button type="submit" disabled={busy || !consent} className="gap-1.5">
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <BellRing className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {busy
                ? isHi
                  ? "सेव हो रहा है…"
                  : "Saving…"
                : isHi
                  ? "फ्री अलर्ट पाएं"
                  : "Get free digest"}
            </span>
          </Button>
        </div>

        <label className="flex items-start gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 accent-primary"
            required
          />
          <span>
            {isHi
              ? "मैं आधिकारिक लिंक के साथ साप्ताहिक/दैनिक डाइजेस्ट प्राप्त करने की सहमति देता/देती हूँ। कभी भी अनसब्सक्राइब किया जा सकता है।"
              : "I explicitly consent to receive digest updates with official links and can unsubscribe at any time."}
          </span>
        </label>
      </form>

      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
      {status && (
        <div role="status" className="flex flex-wrap items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{status}</span>
          {unsubUrl && (
            <Link href={unsubUrl} className="underline text-muted-foreground">
              {isHi ? "अनसब्सक्राइब लिंक" : "Unsubscribe link"}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
