import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, FileText, Gem, GraduationCap, Wallet } from "lucide-react";
import { BandAd } from "@/components/ads/band-ad";
import { ContinueReadingStrip } from "@/components/home/continue-reading-strip";
import { HomeToolLink } from "@/components/home/home-tool-link";
import { Newsletter } from "@/components/home/newsletter";
import { SiteJsonLd } from "@/components/seo/site-json-ld";
import { buildMetadata, SITE } from "@/lib/seo";
import { withLocalePrefix } from "@/lib/i18n/config";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDisabledToolPaths, getToolFlags } from "@/lib/tools/feature-flags";

const verticals = [
  {
    name: "DocumentVerse",
    hub: "/documentverse",
    icon: FileText,
    color: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
    task: "/tools/compress-pdf",
    taskLabel: { en: "Compress a PDF", hi: "PDF का आकार घटाएँ" },
    description: { en: "Resize photos and prepare files for online forms.", hi: "ऑनलाइन फ़ॉर्म के लिए फ़ोटो और PDF तैयार करें।" },
    guide: "/guides/jobs/fix-pdf-rejected-by-online-form",
    guideLabel: "Fix a rejected PDF upload",
  },
  {
    name: "ExamVerse",
    hub: "/examverse",
    icon: GraduationCap,
    color: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
    task: "/tools/docverse/exam-documents",
    taskLabel: { en: "Prepare exam documents", hi: "परीक्षा के दस्तावेज़ तैयार करें" },
    description: { en: "Prepare application documents and practise for exams.", hi: "आवेदन के दस्तावेज़ बनाएं और परीक्षा का अभ्यास करें।" },
    guide: "/guides/jobs/how-to-prepare-signature-for-ssc-application",
    guideLabel: "Prepare a signature for an exam form",
  },
  {
    name: "BusinessVerse",
    hub: "/businessverse",
    icon: BriefcaseBusiness,
    color: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    task: "/tools/business/marketplace-seller-payout",
    taskLabel: { en: "Check a seller payout", hi: "सेलर पेआउट जाँचें" },
    description: { en: "Check marketplace settlements, margins and invoices.", hi: "मार्केटप्लेस सेटलमेंट, मार्जिन और इनवॉइस देखें।" },
    guide: "/guides/money/reconcile-marketplace-settlement-csv",
    guideLabel: "Reconcile a seller settlement CSV",
  },
  {
    name: "SalaryVerse",
    hub: "/salaryverse",
    icon: Wallet,
    color: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    task: "/tools/finance/ctc-salary-breakup",
    taskLabel: { en: "Estimate take-home pay", hi: "इन-हैंड सैलरी का अनुमान लगाएँ" },
    description: { en: "Understand your CTC and compare salary offers.", hi: "CTC समझें और सैलरी ऑफ़र की तुलना करें।" },
    guide: "/guides/money/how-to-calculate-in-hand-salary-india",
    guideLabel: "Understand your take-home salary",
  },
  {
    name: "GoldVerse",
    hub: "/goldverse",
    icon: Gem,
    color: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
    task: "/goldverse/calculators/compare-jeweller-quotes",
    taskLabel: { en: "Compare jeweller quotes", hi: "ज्वेलर के कोटेशन की तुलना करें" },
    description: { en: "Compare jewellery bills and find hallmarking guides.", hi: "गहनों के बिल की तुलना करें और हॉलमार्किंग समझें।" },
    guide: "/guides/money/compare-jeweller-quotes-by-line-item",
    guideLabel: "Compare two jeweller quotes line by line",
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return buildMetadata({
    title: locale === "hi" ? "ContentVerse India | रोज़मर्रा के टूल और गाइड" : SITE.homeTitle,
    description: locale === "hi"
      ? "PDF और फ़ोटो तैयार करें, परीक्षा फ़ॉर्म भरें, सेलर पेआउट जाँचें, इन-हैंड सैलरी का अनुमान लगाएँ और गहनों के कोटेशन की तुलना करें।"
      : SITE.description,
    path: withLocalePrefix("/", locale),
    alternates: buildHreflangAlternates("/"),
  });
}

export default async function HomePage() {
  const [locale, flags] = await Promise.all([getRequestLocale(), getToolFlags()]);
  const isHi = locale === "hi";
  const disabled = new Set(getDisabledToolPaths(flags, verticals.map(({ task }) => ({ path: task }))));
  const sections = [
    { path: "/news", label: isHi ? "ख़बरें" : "News" },
    { path: "/blogs", label: isHi ? "लेख" : "Articles" },
    { path: "/jobs", label: isHi ? "नौकरियाँ" : "Jobs" },
    { path: "/about", label: isHi ? "हमारे बारे में" : "About us" },
  ];

  return (
    <>
      <SiteJsonLd />
      <div className="container max-w-6xl space-y-10 pb-10 md:space-y-14 md:pb-14">
        <header id="home-top" className="border-b border-border/70 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.09),transparent_65%)] px-1 pb-8 pt-10 md:pb-12 md:pt-16">
          <h1 className="max-w-3xl text-balance font-display text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            {isHi ? "भारत के लिए रोज़मर्रा के टूल और गाइड" : "Everyday tools and guides for India"}
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
            {isHi
              ? "PDF और परीक्षा के फ़ॉर्म तैयार करें, सेलर पेआउट जाँचें, सैलरी समझें और गहनों के कोटेशन की तुलना करें।"
              : "Prepare PDFs and exam forms, check seller payouts, estimate take-home pay and compare jewellery quotes."}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <HomeToolLink moduleHub="directory" prefetch={false} href={withLocalePrefix("/tools", locale)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              {isHi ? "टूल खोजें" : "Find a tool"} <ArrowRight aria-hidden="true" className="size-4" />
            </HomeToolLink>
            <Link prefetch={false} href={withLocalePrefix("/guides", locale)} className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-sm font-semibold hover:border-primary/50">
              {isHi ? "गाइड देखें" : "Browse guides"}
            </Link>
          </div>
        </header>

        <section id="everyday-tools" aria-labelledby="tool-audiences-title" className="space-y-4 scroll-mt-28">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 id="tool-audiences-title" className="font-display text-2xl font-bold tracking-tight md:text-3xl">
              {isHi ? "ज़रूरत के हिसाब से टूल चुनें" : "Choose a tool for your task"}
            </h2>
            <HomeToolLink moduleHub="directory" prefetch={false} href={withLocalePrefix("/tools/all", locale)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
              {isHi ? "सभी टूल देखें" : "Browse all tools"} <ArrowRight aria-hidden="true" className="size-4" />
            </HomeToolLink>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {verticals.map(({ name, hub, icon: Icon, color, task, taskLabel, description }) => (
              <li key={hub} className="flex flex-col items-start rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
                <div className="flex items-center gap-3">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${color}`}><Icon aria-hidden="true" className="size-5" /></span>
                  <h3 className="font-display text-lg font-bold">
                    <Link prefetch={false} href={withLocalePrefix(hub, locale)} className="hover:text-primary hover:underline">{name}</Link>
                  </h3>
                </div>
                <p className="my-2 text-sm leading-relaxed text-muted-foreground">{description[locale]}</p>
                {!disabled.has(task) && (
                  <HomeToolLink moduleHub={hub.slice(1)} prefetch={false} href={withLocalePrefix(task, locale)} className="mt-auto inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
                    {taskLabel[locale]} <ArrowRight aria-hidden="true" className="size-4" />
                  </HomeToolLink>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section id="home-guides" aria-labelledby="home-guides-title" className="scroll-mt-28 rounded-2xl border border-border/70 bg-muted/25 px-4 py-5 sm:px-6">
          <h2 id="home-guides-title" className="font-display text-xl font-bold tracking-tight">
            {isHi ? "काम के गाइड" : "Step-by-step guides"}
          </h2>
          {isHi && <p className="mt-1 text-sm text-muted-foreground">नीचे दिए गए गाइड अंग्रेज़ी में हैं।</p>}
          <ul lang="en" className="mt-2 grid gap-x-6 sm:grid-cols-2">
            {verticals.map(({ guide, guideLabel }) => (
              <li key={guide} className="border-b border-border/70">
                <Link prefetch={false} href={guide} className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-medium hover:text-primary hover:underline">
                  {guideLabel} <ArrowRight aria-hidden="true" className="size-4 shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label={isHi ? "ContentVerse के अन्य सेक्शन" : "More from ContentVerse"} className="flex flex-wrap gap-x-6 gap-y-1 border-y border-border/70 py-1">
          {sections.map(({ path, label }) => (
            <Link key={path} prefetch={false} href={withLocalePrefix(path, locale)} className="inline-flex min-h-11 items-center text-sm font-semibold hover:text-primary hover:underline">{label}</Link>
          ))}
        </nav>
      </div>
      <BandAd slotKey="horizontal" className="mx-auto max-w-6xl" />
      <Suspense fallback={null}><ContinueReadingStrip historyOnly /></Suspense>
      <Newsletter />
    </>
  );
}
