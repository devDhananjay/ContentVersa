"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function AlertsClient({ unsubscribeToken }: { unsubscribeToken?: string }) {
  const [topic, setTopic] = useState<"job_alerts" | "exam_alerts" | "gold_price_alerts">("job_alerts");
  const [email, setEmail] = useState("");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("weekly");
  const [preference, setPreference] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [unsubUrl, setUnsubUrl] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!unsubscribeToken) return;
    fetch(`/api/tools/alert-unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) setError(data.error || "Could not process unsubscribe link.");
        else setStatus(`You have been unsubscribed from ${data.topic?.replaceAll("_", " ") || "these"} alerts.`);
      })
      .catch(() => setError("Could not process unsubscribe request."));
  }, [unsubscribeToken]);

  async function submit(e: FormEvent) {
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
        body: JSON.stringify({ topic, email, frequency, preference, consent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not subscribe.");
      setStatus(
        data.duplicate
          ? "You are already subscribed to this alert with these settings."
          : data.reactivated
            ? "Your alert subscription has been reactivated."
            : "Alert preference saved with explicit consent.",
      );
      if (data.unsubscribePath) setUnsubUrl(data.unsubscribePath);
      setEmail("");
      setPreference("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save preference.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-4 sm:p-6 space-y-4">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium">
              <span>Alert Category</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value as typeof topic)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                <option value="job_alerts">Government &amp; Private Job Alerts</option>
                <option value="exam_alerts">Examination &amp; Application Deadline Reminders</option>
                <option value="gold_price_alerts">Gold &amp; Silver Rate Digest</option>
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Frequency</span>
              <select value={frequency} onChange={(e) => setFrequency(e.target.value as typeof frequency)} className="h-10 w-full rounded-md border bg-background px-3 text-sm">
                <option value="weekly">Weekly digest</option>
                <option value="daily">Daily summary</option>
              </select>
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Email Address</span>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            <label className="space-y-1 text-sm font-medium">
              <span>Preference (State / Exam / City, optional)</span>
              <Input value={preference} onChange={(e) => setPreference(e.target.value)} placeholder="e.g. SSC CGL, Mumbai 22K" />
            </label>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            I explicitly consent to receive alerts for the selected topic and understand I can unsubscribe at any time.
          </label>
          <Button type="submit" disabled={busy || !consent}>{busy ? "Saving..." : "Save alert preference"}</Button>
        </form>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {status && (
          <div role="status" className="space-y-1 text-sm text-primary">
            <p>{status}</p>
            {unsubUrl && (
              <p className="text-xs text-muted-foreground">
                Unsubscribe link: <a href={unsubUrl} className="underline">{unsubUrl}</a>
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
