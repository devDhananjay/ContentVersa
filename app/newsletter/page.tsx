import type { Metadata } from "next";
import Link from "next/link";
import { Mail, Newspaper, Coins, Wrench } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NewsletterSignupForm } from "@/components/newsletter/newsletter-signup-form";
import { PageBack } from "@/components/site/page-back";
import { buildMetadata } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";

export const metadata: Metadata = buildMetadata({
  title: "Newsletter — Daily India Briefing, Gold Rate & Exam Alerts | ContentVerse",
  description:
    "Subscribe free to ContentVerse India's newsletter for morning news briefings, daily gold & silver rates, sarkari exam alerts, and practical tools.",
  path: "/newsletter",
  alternates: buildHreflangAlternates("/newsletter"),
});

export default function NewsletterPage() {
  return (
    <div className="container max-w-3xl py-12 space-y-8">
      <PageBack href="/" label="Home" />
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          ContentVerse India · Newsletter
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">
          Morning India Briefing &amp; Daily Utility Alerts
        </h1>
        <p className="text-muted-foreground text-base">
          Get verified India news summaries, daily 22K/24K gold &amp; silver rates, and sarkari exam deadlines directly in your inbox — zero spam, unsubscribe anytime.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Mail className="h-5 w-5 text-primary" />
            Subscribe for free
          </CardTitle>
          <CardDescription>
            Join ContentVerse readers across India. One clean digest, no spam.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <NewsletterSignupForm />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link href="/today" className="rounded-xl border bg-card p-4 hover:border-primary/50 transition-colors">
          <Newspaper className="h-5 w-5 text-primary mb-2" />
          <p className="font-semibold text-sm">Today&apos;s India Hub</p>
          <p className="text-xs text-muted-foreground mt-1">Headlines, Panchang, weather &amp; daily quiz.</p>
        </Link>
        <Link href="/gold-rate-today" className="rounded-xl border bg-card p-4 hover:border-primary/50 transition-colors">
          <Coins className="h-5 w-5 text-amber-500 mb-2" />
          <p className="font-semibold text-sm">Gold &amp; Silver Rates</p>
          <p className="text-xs text-muted-foreground mt-1">22K/24K rates &amp; jewellery bill calculator.</p>
        </Link>
        <Link href="/tools" className="rounded-xl border bg-card p-4 hover:border-primary/50 transition-colors">
          <Wrench className="h-5 w-5 text-emerald-500 mb-2" />
          <p className="font-semibold text-sm">510+ Free Tools</p>
          <p className="text-xs text-muted-foreground mt-1">PDF, photo resizer, salary &amp; tax calculators.</p>
        </Link>
      </div>
    </div>
  );
}
