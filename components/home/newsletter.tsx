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
      <div className="grid items-center gap-6 rounded-[1.75rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-10 dark:border-white/10 dark:via-card dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]">
        <div className="min-w-0">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
              <Mail className="size-5" />
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              {t("home.stayNewsletterTitle")}
            </span>
          </div>
          <h2 id="newsletter-heading" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">{t("home.newsletterCta")}</h2>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{t("home.newsletterSummary")}</p>
        </div>

        {confirmation ? (
          <div className="flex items-start gap-2.5 rounded-2xl border border-[#e5d9c7] bg-card p-4 text-sm text-[hsl(var(--positive))] dark:border-white/10" role="status">
            <CheckCircle2 aria-hidden="true" className="size-5 shrink-0" />
            {confirmation}
          </div>
        ) : (
          <form onSubmit={subscribe} className="min-w-0 rounded-2xl border border-[#ece4d8] bg-card p-4 shadow-sm sm:p-5 dark:border-white/10" aria-busy={loading}>
            <label htmlFor="newsletter-email" className="mb-1.5 block text-xs font-semibold">{t("home.newsletterEmailLabel")}</label>
            <div className="flex flex-col gap-2 min-[475px]:flex-row">
              <Input id="newsletter-email" name="email" type="email" autoComplete="email" required
                maxLength={254} placeholder={t("home.newsletterPlaceholder")} value={email}
                onChange={(event) => { setEmail(event.target.value); setError(""); }}
                className="h-11 flex-1 rounded-xl bg-background" disabled={loading} />
              <button type="submit" disabled={loading} className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#20212b] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#343542] disabled:opacity-60 dark:bg-[#f0c992] dark:text-[#20212b] dark:hover:bg-[#f7d9b1]">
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
