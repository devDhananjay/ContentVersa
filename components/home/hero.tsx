"use client";

import * as React from "react";
import { ArrowRight, BookOpen, Bot, Briefcase, Calculator, Clapperboard, Coins, FileArchive, GraduationCap, ImageDown, Megaphone, ScanText, ShieldCheck, Sparkles, TrendingUp, Wallet, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StickyRailAd } from "@/components/ads/sticky-rail-ad";
import { SiteVoiceSearch } from "@/components/search/site-voice-search";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
// Category links below the search bar are commented out in the homepage hero.
// import { categoryPageHref } from "@/lib/data/categories";
import type { CategoryDef } from "@/lib/data/categories";
import { isHomeHeroVideoEnabled } from "@/lib/site/home-hero-video";
import { cn } from "@/lib/utils";

/**
 * Typewriter without a reserved “longest-word” slot — that caused a visible
 * gap before the rest of the line when a shorter word (e.g. Build) was shown.
 */
function TypewriterWord({ words }: { words: string[] }) {
  const [wordIndex, setWordIndex] = React.useState(0);
  const [text, setText] = React.useState(words[0] ?? "");
  const [phase, setPhase] = React.useState<"typing" | "pause" | "deleting">("typing");
  const [reduce, setReduce] = React.useState(false);

  React.useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  React.useEffect(() => {
    if (reduce) {
      setText(words[wordIndex] ?? "");
      const t = setInterval(
        () => setWordIndex((i) => (i + 1) % words.length),
        2400
      );
      return () => clearInterval(t);
    }

    const full = words[wordIndex] ?? "";
    let timeout: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (text.length < full.length) {
        timeout = setTimeout(() => setText(full.slice(0, text.length + 1)), 70);
      } else {
        timeout = setTimeout(() => setPhase("pause"), 1600);
      }
    } else if (phase === "pause") {
      timeout = setTimeout(() => setPhase("deleting"), 200);
    } else if (phase === "deleting") {
      if (text.length > 0) {
        timeout = setTimeout(() => setText(text.slice(0, -1)), 40);
      } else {
        setWordIndex((i) => (i + 1) % words.length);
        setPhase("typing");
      }
    }

    return () => clearTimeout(timeout);
  }, [text, phase, wordIndex, words, reduce]);

  React.useEffect(() => {
    if (reduce) setText(words[wordIndex] ?? "");
  }, [wordIndex, words, reduce]);

  const display = reduce ? words[wordIndex] : text;

  return (
    <span className="text-gradient inline-flex items-baseline whitespace-nowrap">
      <span>{display}</span>
      <span
        aria-hidden
        className="ml-[2px] inline-block h-[0.78em] w-[2px] translate-y-[0.06em] rounded-[1px] bg-gradient-to-b from-primary to-[hsl(var(--saffron))] animate-pulse motion-reduce:animate-none"
      />
    </span>
  );
}

export type HeroTrendKeyword = {
  title: string;
  href: string;
  traffic?: string;
};

export function HeroTrendingLinks({ keywords }: { keywords: HeroTrendKeyword[] }) {
  const { t } = useDictionary();
  const cinematic = isHomeHeroVideoEnabled();
  const trendChips = keywords.slice(0, 7);
  if (!trendChips.length) return null;

  return (
    <div
      className="flex w-full max-w-xl flex-wrap items-center justify-center gap-2"
      aria-label={t("home.trendSearchesTitle", "Trending searches")}
    >
      <span
        className={cn(
          "inline-flex h-7 shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground",
          cinematic && "dark:text-white/55"
        )}
      >
        <TrendingUp className="h-3.5 w-3.5 text-red-500" aria-hidden />
        {t("home.trendSearchesTitleLead", "Trending")}
      </span>
      {trendChips.map((kw) => (
        <LocaleLink
          key={kw.href}
          href={kw.href}
          className={cn(
            "inline-flex h-7 max-w-[11rem] items-center gap-1 truncate rounded-full border border-border/70 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm transition-colors",
            "hover:border-red-500/35 hover:bg-muted/60",
            cinematic &&
              "dark:border-white/15 dark:bg-white/10 dark:text-white/85 dark:hover:border-red-400/40 dark:hover:bg-white/15"
          )}
          title={kw.traffic ? `${kw.title} (~${kw.traffic})` : kw.title}
        >
          <TrendingUp className="h-3 w-3 shrink-0 text-red-500" aria-hidden />
          <span className="truncate">{kw.title}</span>
        </LocaleLink>
      ))}
    </div>
  );
}

interface Props {
  categories: Pick<CategoryDef, "slug" | "name">[];
  trendingContent?: React.ReactNode;
}

export function Hero({ trendingContent }: Props) {
  // export function Hero({ categories, trendingContent }: Props) {
  const { t } = useDictionary();
  const cinematic = isHomeHeroVideoEnabled();
  // const topics = categories.slice(0, 7);
  const rotatingWords = [
    t("home.rotateRead"),
    t("home.rotateCreate"),
    t("home.rotateGrow"),
    t("home.rotateEarn"),
    t("home.rotateBuild"),
  ];

  const hubs = [
    { href: "/news", label: t("home.hubLiveNews"), live: true },
    { href: "/tools", label: t("home.hubTools"), icon: Wrench },
    { href: "/jobs", label: t("home.hubJobs"), icon: Briefcase },
  ] as const;

  const modules = [
    { href: "/moneyverse/screenshot-scan", label: t("home.heroKwOcr", "OCR"), icon: ScanText },
    { href: "/ai", label: t("home.heroKwAi", "AI"), icon: Bot },
    { href: "/moneyverse", label: t("home.heroKwMoneyVerse", "MoneyVerse"), icon: Wallet },
    { href: "/cineverse", label: t("home.heroKwCineVerse", "CineVerse"), icon: Clapperboard },
    { href: "/goldverse", label: t("home.heroKwGoldVerse", "GoldVerse"), icon: Coins },
    { href: "/huid-verification", label: t("home.heroKwHuid", "HUID"), icon: ShieldCheck },
  ] as const;

  return (
    <section className="relative">
      <div className="relative mx-auto flex min-h-[calc(var(--home-hero-height)-var(--site-header-offset))] w-full max-w-[96rem] flex-col px-2 py-4 sm:px-3 md:py-6">
        {/* Ads sit at the outer corners; hero content stays centered */}
        <div className="flex w-full flex-1 items-stretch">
          <div className="hidden w-[160px] shrink-0 justify-start pt-2 xl:flex 2xl:w-[180px]">
            <StickyRailAd
              slotKey="sidebar"
              sticky={false}
              label="Sponsored left"
            />
          </div>

          <div
            className="home-hero-content mx-auto flex w-full min-w-0 max-w-[36rem] flex-1 flex-col items-center justify-evenly gap-3 px-3 py-2 text-center sm:gap-3.5 sm:px-6 sm:py-3"
          >
            {/* Advertise CTA — compact pill above the editorial eyebrow */}
            <div className="flex justify-center">
              <LocaleLink
                href="/advertise"
                className={cn(
                  "group relative inline-flex items-center gap-2 overflow-hidden rounded-full py-1 pl-1 pr-2.5",
                  "border border-transparent bg-card/80 shadow-[0_8px_28px_-14px_hsl(var(--primary)/0.5)] backdrop-blur-md",
                  "transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5",
                  "hover:shadow-[0_12px_32px_-12px_hsl(var(--saffron)/0.45)]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/45",
                  cinematic && "dark:bg-black/35 dark:shadow-[0_10px_32px_-12px_rgba(0,0,0,0.6)]"
                )}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-full p-px motion-reduce:animate-none"
                  style={{
                    background:
                      "linear-gradient(120deg, hsl(var(--primary)), hsl(var(--saffron)), hsl(var(--primary)))",
                    backgroundSize: "200% 200%",
                    WebkitMask:
                      "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                    WebkitMaskComposite: "xor",
                    maskComposite: "exclude",
                    animation: "cv-ad-border-shift 3.2s linear infinite",
                  }}
                />

                <span className="relative z-[1] flex h-7 w-7 shrink-0 items-center justify-center">
                  <span className="hidden md:inline-flex absolute inset-0 rounded-full bg-primary/20 animate-ping motion-reduce:animate-none" />
                  <span
                    className={cn(
                      "relative flex h-7 w-7 items-center justify-center rounded-full",
                      "bg-gradient-to-br from-primary via-primary/85 to-[hsl(var(--saffron))]",
                      "shadow-[0_4px_12px_-4px_hsl(var(--primary)/0.65)]"
                    )}
                    aria-hidden
                  >
                    <Megaphone className="h-3 w-3 text-white" strokeWidth={2.4} />
                  </span>
                </span>

                <span className="relative z-[1] flex flex-col items-start gap-0.5 text-left leading-none">
                  <span className="font-display text-[12px] font-bold tracking-tight text-gradient">
                    {t("home.advertise")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[8px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                    <span className="h-0.5 w-0.5 rounded-full bg-[hsl(var(--saffron))]" />
                    {t("home.advertiseSub")}
                  </span>
                </span>

                <span
                  className={cn(
                    "relative z-[1] flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                    "bg-muted/70 text-foreground transition-colors duration-300",
                    "group-hover:bg-primary group-hover:text-primary-foreground"
                  )}
                >
                  <ArrowRight
                    className={cn(
                      "h-3 w-3 transition-transform duration-300",
                      "group-hover:translate-x-0.5"
                    )}
                  />
                </span>
              </LocaleLink>
            </div>

            {/* Badge */}
            <div className="flex justify-center">
              <Badge
                variant="neon"
                className={cn(
                  "gap-1.5 border-border/80 bg-card/85 px-3.5 py-1 text-[11px] font-medium tracking-wide text-muted-foreground shadow-sm backdrop-blur-md",
                  cinematic && "dark:border-white/20 dark:bg-white/10 dark:text-white"
                )}
              >
                <span className="inline-flex shrink-0">
                  <Sparkles className="h-3 w-3 text-accent" />
                </span>
                {t("home.badge")}
              </Badge>
            </div>

            {/* Brand */}
            <h1
              className={cn(
                "font-display font-semibold tracking-[-0.03em] text-[clamp(2rem,4.6vw,3rem)] leading-[1.1]",
                cinematic && "dark:drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]"
              )}
            >
              <span className="block text-balance text-gradient">
                ContentVerse India
              </span>
              <span className="sr-only">
                {" "}— Live India News, Gold Rate, Sarkari Updates and Free Tools
              </span>
            </h1>

            <div className="h-px w-10 origin-center bg-gradient-to-r from-transparent via-primary/55 to-transparent" />

            <p
              className={cn(
                "inline-flex max-w-full flex-wrap items-baseline justify-center gap-x-1.5 font-display text-[clamp(0.95rem,2vw,1.15rem)] font-medium leading-[1.4] tracking-[-0.012em]",
                "text-foreground/80",
                cinematic && "dark:text-white/85"
              )}
            >
              <TypewriterWord words={rotatingWords} />
              <span className="text-muted-foreground/85">
                {t("home.taglineRest")}
              </span>
            </p>

            <p
              className={cn(
                "max-w-lg text-pretty text-[13px] leading-relaxed text-muted-foreground sm:text-sm",
                cinematic && "dark:text-white/65"
              )}
            >
              {t("home.heroBody")}
            </p>

            <div className="w-full">
              <SiteVoiceSearch
                size="hero"
                searchPath="/search"
                className="mx-auto max-w-md"
                placeholder={t("home.searchPlaceholder")}
                inputClassName={cn(
                  cinematic &&
                    "dark:bg-white/10 dark:border-white/20 dark:text-white dark:placeholder:text-white/45"
                )}
              />
            </div>

            <nav aria-label={t("home.hubTools")} className="flex w-full max-w-lg flex-wrap justify-center gap-2">
              {[
                { href: "/tools/docverse/compress-image-20kb", label: t("home.quickImage", "Compress image to 20 KB"), icon: ImageDown },
                { href: "/tools/docverse/exam-documents", label: t("home.quickExam", "Exam photos and signatures"), icon: GraduationCap },
                { href: "/tools/compress-pdf", label: t("home.quickPdf", "Compress PDF"), icon: FileArchive },
                { href: "/tools/education/attendance-calculator", label: t("home.quickAttendance", "Attendance calculator"), icon: Calculator },
              ].map(({ href, label, icon: Icon }) => (
                <LocaleLink
                  key={href}
                  href={href}
                  prefetch={false}
                  className={cn(
                    "inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-full border border-border/70 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm transition-colors",
                    "hover:border-red-500/35 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    cinematic &&
                      "dark:border-white/15 dark:bg-white/10 dark:text-white/85 dark:hover:border-red-400/40 dark:hover:bg-white/15"
                  )}
                >
                  <Icon aria-hidden="true" className="size-3 shrink-0 text-primary" />
                  {label}
                </LocaleLink>
              ))}
            </nav>

            {trendingContent}

            <div className="flex items-center justify-center gap-2.5">
              <div className="transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
                <LocaleLink
                  href="/guides"
                  className={cn(
                    "group inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-[13px] font-medium text-background transition-colors",
                    "hover:bg-foreground/90 hover:shadow-[0_10px_28px_-14px_hsl(var(--foreground)/0.55)]",
                    cinematic && "dark:bg-white dark:text-black dark:hover:bg-white/90"
                  )}
                >
                  <BookOpen className="h-3.5 w-3.5 opacity-80" />
                  {t("home.ctaGuides")}
                  <ArrowRight className="h-3.5 w-3.5 opacity-55 transition-transform group-hover:translate-x-0.5" />
                </LocaleLink>
              </div>
              <div className="transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
                <LocaleLink
                  href="/blogs"
                  className={cn(
                    "group inline-flex h-9 items-center gap-1 rounded-full border border-border bg-card/80 px-4 text-[13px] font-medium text-foreground/80 shadow-sm backdrop-blur-sm transition-colors",
                    "hover:border-foreground/20 hover:bg-card hover:text-foreground",
                    cinematic &&
                      "dark:border-white/20 dark:bg-white/5 dark:text-white/80 dark:hover:border-white/35 dark:hover:bg-white/10 dark:hover:text-white"
                  )}
                >
                  {t("home.ctaArticles")}
                  <ArrowRight className="h-3.5 w-3.5 opacity-45 transition-transform group-hover:translate-x-0.5" />
                </LocaleLink>
              </div>
            </div>

            <div className="flex w-full flex-col items-center gap-3 border-t border-border/40 pt-4">
              {/* Category links below the search bar: Technology, AI, Programming, Business, Finance, Startups, Health.
              {topics.length > 0 ? (
                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  {topics.map((cat) => (
                    <LocaleLink
                      key={cat.slug}
                      href={categoryPageHref(cat.slug)}
                      className={cn(
                        "inline-flex h-7 items-center rounded-full border border-border/50 bg-background/70 px-2.5 text-[11px] font-medium text-muted-foreground transition-all",
                        "hover:-translate-y-px hover:border-border hover:bg-card hover:text-foreground hover:shadow-sm",
                        cinematic &&
                          "dark:border-white/10 dark:bg-white/[0.04] dark:text-white/55 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white"
                      )}
                    >
                      {cat.name}
                    </LocaleLink>
                  ))}
                </div>
              ) : null}
              */}

              <p
                className={cn(
                  "flex flex-wrap items-center justify-center gap-x-2.5 text-[11px] text-muted-foreground/70",
                  cinematic && "dark:text-white/40"
                )}
              >
                {hubs.map((item, i) => (
                  <React.Fragment key={item.href}>
                    {i > 0 ? (
                      <span aria-hidden className="text-muted-foreground/30">
                        ·
                      </span>
                    ) : null}
                    <LocaleLink
                      href={item.href}
                      className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                    >
                      {"live" in item && item.live ? (
                        <span className="relative flex h-1.5 w-1.5" aria-hidden>
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500/60 opacity-75 motion-reduce:animate-none" />
                          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
                        </span>
                      ) : null}
                      {"icon" in item ? (
                        <item.icon aria-hidden="true" className="size-3 shrink-0 text-primary" />
                      ) : null}
                      {item.label}
                    </LocaleLink>
                  </React.Fragment>
                ))}
              </p>

              {/* Product modules */}
              <p
                className={cn(
                  "flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground/65",
                  cinematic && "dark:text-white/40"
                )}
              >
                {modules.map((item, i) => (
                  <React.Fragment key={item.href}>
                    {i > 0 ? (
                      <span aria-hidden className="text-muted-foreground/25">
                        ·
                      </span>
                    ) : null}
                    <LocaleLink
                      href={item.href}
                      className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                    >
                      <item.icon aria-hidden="true" className="size-3 shrink-0 text-primary" />
                      {item.label}
                    </LocaleLink>
                  </React.Fragment>
                ))}
              </p>
            </div>
          </div>

          <div className="hidden w-[160px] shrink-0 justify-end pt-2 xl:flex 2xl:w-[180px]">
            <StickyRailAd
              slotKey="hub"
              sticky={false}
              label="Sponsored right"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
