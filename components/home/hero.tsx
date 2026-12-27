"use client";

import * as React from "react";
import { ArrowRight, BookOpen, Bot, Briefcase, Calculator, Clapperboard, Coins, FileArchive, FileText, GraduationCap, ImageDown, Megaphone, ScanText, ShieldCheck, Sparkles, TrendingUp, Wallet, Wrench } from "lucide-react";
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
            "inline-flex h-7 max-w-[11rem] items-center gap-1 truncate rounded-full border border-emerald-500/30 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm transition-colors",
            "hover:border-emerald-500/55 hover:bg-emerald-500/[0.05]",
            cinematic &&
              "dark:border-emerald-400/25 dark:bg-white/10 dark:text-white/85 dark:hover:border-emerald-400/50 dark:hover:bg-white/15"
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
    { href: "/news", label: t("home.hubLiveNews"), indicator: "news" },
    { href: "/sports", label: t("home.hubLiveCricket"), indicator: "cricket" },
    { href: "/tools", label: t("home.hubTools"), icon: Wrench },
    { href: "/jobs", label: t("home.hubJobs"), icon: Briefcase },
    { href: "/moneyverse/screenshot-scan", label: t("home.heroKwOcr"), icon: ScanText },
    { href: "/ai", label: t("home.heroKwAi"), icon: Bot },
    { href: "/huid-verification", label: t("home.heroKwHuid"), icon: ShieldCheck },
  ] as const;

  const modules = [
    { href: "/moneyverse", label: t("home.heroKwMoneyVerse", "MoneyVerse"), icon: Wallet },
    { href: "/cineverse", label: t("home.heroKwCineVerse", "CineVerse"), icon: Clapperboard },
    { href: "/goldverse", label: t("home.heroKwGoldVerse", "GoldVerse"), icon: Coins },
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
            {/* Advertise CTA — compact luxury pill above the editorial eyebrow */}
            <div className="flex justify-center">
              <div className="group relative inline-flex rounded-full p-px">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-full opacity-80 transition-opacity duration-300 group-hover:opacity-100"
                >
                  <div className="absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2">
                    <div
                      className="h-full w-full animate-[spin_6s_linear_infinite] motion-reduce:animate-none"
                      style={{
                        background:
                          "conic-gradient(from 0deg, #F59E0B 0deg, #F43F5E 72deg, #8B5CF6 144deg, #0EA5E9 216deg, #10B981 288deg, #F59E0B 360deg)",
                      }}
                    />
                  </div>
                </div>
                <LocaleLink
                  href="/advertise"
                  className={cn(
                    "relative z-[1] inline-flex items-center gap-2 overflow-hidden rounded-full py-1 pl-1 pr-2.5",
                    "bg-gradient-to-r from-white via-[#fcfaf6] to-[#faf0df] shadow-[0_8px_24px_-12px_rgba(112,76,32,0.35)]",
                    "transition-[transform,box-shadow] duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_12px_28px_-12px_rgba(112,76,32,0.45)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/45",
                    cinematic && "dark:from-[#20212b] dark:via-[#262732] dark:to-[#20212b] dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.65)]"
                  )}
                >
                <span className="relative z-[1] flex h-6 w-6 shrink-0 items-center justify-center">
                  <span className="hidden md:inline-flex absolute inset-0 rounded-full bg-[#94601f]/25 animate-ping motion-reduce:animate-none dark:bg-[#f0c992]/30" />
                  <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#20212b] text-[#f4c98d] shadow-sm dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden>
                    <Megaphone className="h-3 w-3" strokeWidth={2.2} />
                  </span>
                </span>

                <span className="relative z-[1] flex flex-col items-start gap-0.5 text-left leading-none">
                  <span className="font-display text-[11px] font-bold tracking-tight bg-gradient-to-r from-[#D97706] via-[#E11D48] to-[#7C3AED] bg-clip-text text-transparent dark:from-[#F59E0B] dark:via-[#F43F5E] dark:to-[#10B981]">
                    {t("home.advertise")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#94601f] dark:text-[#e8bf87]">
                    <span className="h-1 w-1 rounded-full bg-[#94601f] dark:bg-[#f0c992]" />
                    {t("home.advertiseSub")}
                  </span>
                </span>

                <span
                  className={cn(
                    "relative z-[1] flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                    "bg-[#faf0df] text-[#8c5a20] transition-colors duration-300",
                    "group-hover:bg-[#20212b] group-hover:text-[#f4c98d] dark:bg-white/10 dark:text-[#efc995] dark:group-hover:bg-[#f0c992] dark:group-hover:text-[#20212b]"
                  )}
                >
                  <ArrowRight
                    className="h-2.5 w-2.5 transition-transform duration-300 group-hover:translate-x-0.5"
                  />
                </span>
                </LocaleLink>
              </div>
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
                "max-w-lg text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base",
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
                  "py-0 max-md:placeholder-shown:pb-0.5 max-md:placeholder:text-[12px]",
                  cinematic &&
                    "dark:bg-white/10 dark:border-white/20 dark:text-white dark:placeholder:text-white/45"
                )}
              />
            </div>

            <nav aria-label={t("home.heroQuickLinks")} className="w-full min-w-0">
              <p
                className={cn(
                  "mx-auto flex flex-wrap items-center justify-center gap-x-1 gap-y-1 whitespace-nowrap py-1 text-[10px] font-medium text-muted-foreground sm:flex-nowrap sm:gap-x-1.5 sm:text-[11px]",
                  cinematic && "dark:text-white/40"
                )}
              >
                {hubs.map((item, i) => {
                  const HubLink = item.href.startsWith("#") ? "a" : LocaleLink;
                  return (
                    <React.Fragment key={item.href}>
                      {i > 0 ? (
                        <span aria-hidden className="text-muted-foreground/30">
                          ·
                        </span>
                      ) : null}
                      <HubLink
                        href={item.href}
                        className={cn(
                          "group inline-flex min-h-6 shrink-0 items-center gap-1 rounded-full border border-transparent px-1.5 py-0.5 transition-all duration-200",
                          "hover:-translate-y-0.5 hover:border-amber-500/20 hover:bg-amber-500/[0.06] hover:text-foreground active:scale-[0.98]",
                          cinematic && "dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white"
                        )}
                      >
                        {"indicator" in item && item.indicator === "news" ? (
                          <span className="relative flex h-1.5 w-1.5" aria-hidden>
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500/60 opacity-75 motion-reduce:animate-none" />
                            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-500" />
                          </span>
                        ) : null}
                        {"indicator" in item && item.indicator === "cricket" && (
                          <span aria-hidden className="cricket-tricolor-dot size-1.5 shrink-0 rounded-full" />
                        )}
                        {"icon" in item ? (
                          <item.icon aria-hidden="true" className="hidden size-3 shrink-0 text-primary transition-transform duration-200 group-hover:scale-110 sm:block" />
                        ) : null}
                        {item.label}
                      </HubLink>
                    </React.Fragment>
                  );
                })}
              </p>
            </nav>

            {trendingContent}

            <div className="flex items-center justify-center gap-2.5">
              <div className="transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
                <LocaleLink
                  href="/guides"
                  className={cn(
                    "group inline-flex h-8 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-xs font-medium text-background transition-colors",
                    "hover:bg-foreground/90 hover:shadow-[0_10px_28px_-14px_hsl(var(--foreground)/0.55)]",
                    cinematic && "dark:bg-white dark:text-black dark:hover:bg-white/90"
                  )}
                >
                  <BookOpen className="h-3 w-3 opacity-80" />
                  {t("home.ctaGuides")}
                  <ArrowRight className="h-3 w-3 opacity-55 transition-transform group-hover:translate-x-0.5" />
                </LocaleLink>
              </div>
              <div className="transition-transform hover:-translate-y-0.5 active:scale-[0.98]">
                <LocaleLink
                  href="/blogs"
                  className={cn(
                    "group inline-flex h-8 items-center gap-1.5 rounded-full border border-amber-500/35 bg-card/80 px-3.5 text-xs font-medium text-foreground/85 shadow-sm backdrop-blur-sm transition-colors",
                    "hover:border-amber-500/60 hover:bg-amber-500/[0.05] hover:text-foreground",
                    cinematic &&
                      "dark:border-amber-400/30 dark:bg-white/5 dark:text-white/85 dark:hover:border-amber-400/55 dark:hover:bg-white/10 dark:hover:text-white"
                  )}
                >
                  <FileText className="h-3 w-3 opacity-80" aria-hidden="true" />
                  {t("home.ctaArticles")}
                  <ArrowRight className="h-3 w-3 opacity-45 transition-transform group-hover:translate-x-0.5" />
                </LocaleLink>
              </div>
            </div>

            <nav aria-label={t("home.hubTools")} className="flex w-full max-w-lg flex-wrap justify-center gap-2">
              {[
                { href: "/tools/docverse/compress-image-20kb", label: t("home.quickImage", "Compress image to 20 KB"), icon: ImageDown, borderClass: "border-sky-500/30 hover:border-sky-500/55 hover:bg-sky-500/[0.05] dark:border-sky-400/25 dark:hover:border-sky-400/50", iconClass: "text-sky-600 dark:text-sky-400" },
                { href: "/tools/docverse/exam-documents", label: t("home.quickExam", "Exam photos and signatures"), icon: GraduationCap, borderClass: "border-violet-500/30 hover:border-violet-500/55 hover:bg-violet-500/[0.05] dark:border-violet-400/25 dark:hover:border-violet-400/50", iconClass: "text-violet-600 dark:text-violet-400" },
                { href: "/tools/compress-pdf", label: t("home.quickPdf", "Compress PDF"), icon: FileArchive, borderClass: "border-amber-500/30 hover:border-amber-500/55 hover:bg-amber-500/[0.05] dark:border-amber-400/25 dark:hover:border-amber-400/50", iconClass: "text-amber-600 dark:text-amber-400" },
                { href: "/tools/education/attendance-calculator", label: t("home.quickAttendance", "Attendance calculator"), icon: Calculator, borderClass: "border-emerald-500/30 hover:border-emerald-500/55 hover:bg-emerald-500/[0.05] dark:border-emerald-400/25 dark:hover:border-emerald-400/50", iconClass: "text-emerald-600 dark:text-emerald-400" },
              ].map(({ href, label, icon: Icon, borderClass, iconClass }) => (
                <LocaleLink
                  key={href}
                  href={href}
                  prefetch={false}
                  className={cn(
                    "inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-full border bg-card px-2.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    borderClass,
                    cinematic && "dark:bg-white/10 dark:text-white/85 dark:hover:bg-white/15"
                  )}
                >
                  <Icon aria-hidden="true" className={cn("size-3 shrink-0", iconClass)} />
                  {label}
                </LocaleLink>
              ))}
            </nav>

            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
              {modules.map(({ href, label, icon: Icon }) => (
                <LocaleLink
                  key={href}
                  href={href}
                  className={cn(
                    "group inline-flex items-center gap-1 rounded-full border border-transparent px-2.5 py-1 transition-all duration-200",
                    "hover:-translate-y-0.5 hover:border-amber-500/20 hover:bg-amber-500/[0.06] hover:text-foreground active:scale-[0.98]",
                    cinematic && "dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white"
                  )}
                >
                  <Icon className="size-3 text-primary transition-transform duration-200 group-hover:scale-110" aria-hidden />
                  {label}
                </LocaleLink>
              ))}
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
