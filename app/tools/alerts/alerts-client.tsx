"use client";

import { useState, type FormEvent } from "react";
import { BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GlassSelect } from "@/components/ui/glass-select";
import { Input } from "@/components/ui/input";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { ALERT_LABELS, ALERT_TOPICS, type AlertTopic } from "@/lib/tools/alert-topics";

type AlertLink = { action: "confirm" | "unsubscribe"; token: string };

export function AlertsClient({ link, initialTopic }: { link?: AlertLink; initialTopic: AlertTopic }) {
  const locale = useLocale();
  const hi = locale === "hi";
  const [topic, setTopic] = useState<AlertTopic>(initialTopic);
  const [email, setEmail] = useState("");
  const [frequency, setFrequency] = useState("weekly");
  const [preference, setPreference] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || (!link && !consent)) return;
    setBusy(true);
    setStatus("");
    setError("");
    try {
      const res = await fetch(`/api/tools/alert-${link?.action ?? "subscribe"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(link
          ? { token: link.token }
          : { topic, email, frequency, preference, consent, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (link && res.status === 404) {
          throw new Error(hi ? "यह लिंक अब मान्य नहीं है।" : "This link is no longer valid.");
        }
        throw new Error(data.error || (hi ? "कृपया फिर कोशिश करें।" : "Please try again."));
      }
      if (link) {
        setStatus(link.action === "confirm"
          ? hi ? "आपके अलर्ट सक्रिय हो गए हैं।" : "Your alerts are active."
          : hi ? "इस अलर्ट से अनसब्सक्राइब हो गया है।" : "You have unsubscribed from this alert.");
      } else {
        trackToolEvent("alert_signup_submitted", { tool_slug: "alerts", module_hub: "tools", format: topic });
        setStatus(hi
          ? "नए अलर्ट या पसंद में बदलाव की पुष्टि के लिए अपना ईमेल देखें।"
          : "Check your inbox to confirm the new alert or preference change.");
        setEmail("");
        setConsent(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : hi ? "कृपया फिर कोशिश करें।" : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const confirmationLabel = link?.action === "confirm"
    ? hi ? "अलर्ट की पुष्टि करें" : "Confirm alerts"
    : hi ? "अनसब्सक्राइब करें" : "Unsubscribe";

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <form onSubmit={submit} className="space-y-4">
          {link ? (
            <p className="text-sm text-muted-foreground">
              {link.action === "confirm"
                ? hi ? "ईमेल अलर्ट शुरू करने के लिए पुष्टि करें।" : "Confirm to start receiving this email alert."
                : hi ? "इस अलर्ट को बंद करने के लिए पुष्टि करें।" : "Confirm to stop receiving this email alert."}
            </p>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1 text-sm font-medium">
                  <span>{hi ? "अलर्ट का विषय" : "Alert category"}</span>
                  <GlassSelect value={topic} onChange={(e) => setTopic(e.target.value as AlertTopic)} className="h-10 w-full">
                    {ALERT_TOPICS.map((item) => <option key={item} value={item}>{ALERT_LABELS[item][locale]}</option>)}
                  </GlassSelect>
                </label>
                <label className="space-y-1 text-sm font-medium">
                  <span>{hi ? "कितनी बार" : "Frequency"}</span>
                  <GlassSelect value={frequency} onChange={(e) => setFrequency(e.target.value)} className="h-10 w-full">
                    <option value="weekly">{hi ? "साप्ताहिक डाइजेस्ट" : "Weekly digest"}</option>
                    <option value="daily">{hi ? "दैनिक सारांश" : "Daily summary"}</option>
                  </GlassSelect>
                </label>
                <label className="space-y-1 text-sm font-medium">
                  <span>{hi ? "ईमेल पता" : "Email address"}</span>
                  <Input type="email" autoComplete="email" maxLength={120} required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                </label>
                <label className="space-y-1 text-sm font-medium">
                  <span>{hi ? "शहर, राज्य या परीक्षा (वैकल्पिक)" : "State, exam or city (optional)"}</span>
                  <Input maxLength={120} value={preference} onChange={(e) => setPreference(e.target.value)} placeholder={hi ? "जैसे SSC CGL या मुंबई" : "e.g. SSC CGL or Mumbai"} />
                </label>
              </div>
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                {hi ? "मैं ईमेल अलर्ट पाने की सहमति देता/देती हूँ। मैं कभी भी अनसब्सक्राइब कर सकता/सकती हूँ।" : "I consent to receive email alerts for this topic and can unsubscribe at any time."}
              </label>
            </>
          )}
          {(!link || !status) && (
            <Button type="submit" loading={busy} disabled={!link && !consent}>
              {!busy && <BellRing className="size-4" aria-hidden="true" />}
              {link ? confirmationLabel : hi ? "अलर्ट के लिए साइन अप करें" : "Sign up for alerts"}
            </Button>
          )}
        </form>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {status && <p role="status" className="text-sm text-primary">{status}</p>}
        {link && <LocaleLink href="/tools/alerts" className="text-sm underline">{hi ? "सभी अलर्ट" : "All alerts"}</LocaleLink>}
      </CardContent>
    </Card>
  );
}
