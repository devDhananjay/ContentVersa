"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useDictionary } from "@/components/i18n/use-dictionary";

export function Newsletter() {
  const { t } = useDictionary();
  const [email, setEmail] = useState("");
  const [confirmation, setConfirmation] = useState<string>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || loading) return;

    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await response.json() as { error?: string; emailSent?: boolean };
      if (!response.ok) {
        setError(data.error || t("home.newsletterError"));
        return;
      }
      setConfirmation(t(data.emailSent ? "home.newsletterToastCheck" : "home.newsletterToastDone"));
    } catch {
      setError(t("home.newsletterError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="newsletter" aria-labelledby="newsletter-heading" className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] py-10 md:py-14">
      <div className="grid items-center gap-6 rounded-[1.75rem] border border-primary/15 bg-gradient-to-br from-primary/[0.075] to-card p-5 shadow-[var(--v2-shadow-sm)] sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-10">
        <div className="min-w-0">
          <span className="mb-3 inline-flex min-h-8 items-center gap-2 rounded-full border border-primary/15 bg-card px-2.5 text-xs font-semibold text-primary">
            <Mail aria-hidden="true" className="size-3.5" />{t("home.stayNewsletterTitle")}
          </span>
          <h2 id="newsletter-heading" className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t("home.newsletterCta")}</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{t("home.newsletterSummary")}</p>
        </div>

        {confirmation ? (
          <div className="flex items-start gap-2.5 rounded-2xl border bg-card p-4 text-sm text-[hsl(var(--positive))]" role="status">
            <CheckCircle2 aria-hidden="true" className="size-5 shrink-0" />
            {confirmation}
          </div>
        ) : (
          <form onSubmit={subscribe} className="min-w-0 rounded-2xl border bg-card p-3.5 sm:p-4" aria-busy={loading}>
            <label htmlFor="newsletter-email" className="mb-1.5 block text-xs font-semibold">{t("home.newsletterEmailLabel")}</label>
            <div className="flex flex-col gap-2 min-[475px]:flex-row">
              <Input id="newsletter-email" name="email" type="email" autoComplete="email" required
                maxLength={254} placeholder={t("home.newsletterPlaceholder")} value={email}
                onChange={(event) => { setEmail(event.target.value); setError(""); }}
                className="h-11 flex-1 rounded-lg bg-background" disabled={loading} />
              <button type="submit" disabled={loading} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">
                {loading ? <Loader2 aria-hidden="true" className="size-4 animate-spin" /> : <ArrowRight aria-hidden="true" className="size-4" />}
                {loading ? t("common.loading") : t("home.newsletterSubscribe")}
              </button>
            </div>
            {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
            <p className="mt-2 text-xs text-muted-foreground">{t("home.newsletterUnsubscribe")}</p>
          </form>
        )}
      </div>
    </section>
  );
}
