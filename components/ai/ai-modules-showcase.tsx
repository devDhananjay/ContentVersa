"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  FileSearch,
  FileText,
  Landmark,
  Languages,
  LineChart,
  Mic,
  ScanText,
  Sparkles,
  UserCheck,
} from "lucide-react";

const AI_MODULES = [
  {
    title: "Bank Statement AI",
    badge: "MoneyVerse",
    description: "Upload PDF/CSV statements for instant income, expense, and hidden subscription insights.",
    href: "/moneyverse/bank-statement-analyzer",
    icon: Landmark,
  },
  {
    title: "Screenshot & Bill OCR",
    badge: "Vision",
    description: "Extract text, UPI payment details, and receipt totals from any screenshot in seconds.",
    href: "/moneyverse/screenshot-scan",
    icon: ScanText,
  },
  {
    title: "Resume & Career Studio",
    badge: "Jobs",
    description: "Craft ATS-friendly Indian resumes, cover letters, and interview prep with AI.",
    href: "/tools/resume-maker",
    icon: UserCheck,
  },
  {
    title: "PDF Intelligence Suite",
    badge: "DocVerse",
    description: "Extract text, compress to exact KB, merge, and inspect PDFs privately in your browser.",
    href: "/tools/docverse/pdf-text-extract",
    icon: FileText,
  },
  {
    title: "Live Market & Gold AI",
    badge: "Finance",
    description: "Track live Nifty 50, Sensex, stock watchlists, and city-wise 22K/24K Gold rates.",
    href: "/finance",
    icon: LineChart,
  },
  {
    title: "Voice & Bhasha Studio",
    badge: "Audio",
    description: "Transcribe audio, translate English ↔ Hindi, and test Versie 3D voice & lip-sync.",
    href: "/tools/text/audio-transcription",
    icon: Mic,
  },
];

const QUICK_AI_TEMPLATES = [
  {
    label: "Compare New vs Old Tax Regime",
    href: "/ai?mode=compare",
    icon: FileSearch,
  },
  {
    label: "Explain SIP & Step-Up Wealth",
    href: "/ai?mode=explain",
    icon: Sparkles,
  },
  {
    label: "Polish My Resume Summary",
    href: "/ai?mode=resume",
    icon: UserCheck,
  },
  {
    label: "Summarize Today's Top News",
    href: "/ai?mode=summarize",
    icon: Languages,
  },
];

export function AiModulesShowcase() {
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[hsl(var(--accent))] dark:text-[hsl(var(--saffron))]">
            <Sparkles className="h-3.5 w-3.5" />
            AI Suite Modules
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold tracking-tight">
            Specialized AI Tools Across ContentVerse
          </h2>
        </div>
        <Link
          href="/ai/playground"
          className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 py-1.5 text-xs font-semibold hover:border-primary/50 transition-colors"
        >
          Launch Versie 3D Studio
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {AI_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <Link
              key={mod.href}
              href={mod.href}
              className="group flex flex-col justify-between rounded-2xl border border-border/75 bg-card/80 p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[hsl(var(--saffron)/0.45)] hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[hsl(var(--saffron)/0.14)] text-[hsl(var(--accent))] dark:text-[hsl(var(--saffron))]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="rounded-full border border-border/70 bg-background/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    {mod.badge}
                  </span>
                </div>
                <h3 className="mt-3.5 font-display text-base font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
                  {mod.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[hsl(var(--accent))] dark:text-[hsl(var(--saffron))]">
                Open module
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border/75 bg-gradient-to-r from-[#FAF7F1] to-[#F3ECE0] dark:from-[#1A1B24] dark:to-[#13141C] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          Instant AI Prompt Starters
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_AI_TEMPLATES.map((tpl) => {
            const Icon = tpl.icon;
            return (
              <Link
                key={tpl.label}
                href={tpl.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/90 px-3.5 py-1.5 text-xs font-medium text-foreground hover:border-[hsl(var(--saffron)/0.5)] transition-colors"
              >
                <Icon className="h-3.5 w-3.5 text-[hsl(var(--saffron))]" />
                {tpl.label}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
