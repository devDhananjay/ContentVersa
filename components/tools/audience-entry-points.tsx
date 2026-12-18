"use client";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  Calculator,
  ClipboardList,
  FileDown,
  FileText,
  Film,
  GraduationCap,
  Image,
  Keyboard,
  Landmark,
  Languages,
  LayoutGrid,
  Link2,
  Megaphone,
  Newspaper,
  ReceiptText,
  ScrollText,
  Store,
  TextCursorInput,
  Wallet,
} from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { AppLocale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const audiences = [
  {
    id: "exam-applicants",
    title: { en: "Exams & job applications", hi: "परीक्षा और नौकरी के आवेदन" },
    icon: BriefcaseBusiness,
    accent: "bg-indigo-100 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
    links: [
      { href: "/tools/docverse/exam-documents", icon: ClipboardList, en: "Prepare exam documents", hi: "परीक्षा के दस्तावेज़ तैयार करें" },
      { href: "/jobs/govt", icon: BriefcaseBusiness, en: "Find government jobs", hi: "सरकारी नौकरियाँ देखें" },
    ],
  },
  {
    id: "students",
    title: { en: "Students & learning", hi: "पढ़ाई और अभ्यास" },
    icon: GraduationCap,
    accent: "bg-sky-100 text-sky-700 dark:bg-sky-400/15 dark:text-sky-300",
    links: [
      { href: "/tools/education", icon: Calculator, en: "Calculators & study tools", hi: "कैलकुलेटर और पढ़ाई के टूल" },
      { href: "/examverse", icon: Keyboard, en: "Practise typing & exams", hi: "टाइपिंग और परीक्षा का अभ्यास" },
    ],
  },
  {
    id: "document-users",
    title: { en: "PDFs & images", hi: "PDF और फ़ोटो" },
    icon: FileText,
    accent: "bg-violet-100 text-violet-700 dark:bg-violet-400/15 dark:text-violet-300",
    links: [
      { href: "/tools/compress-pdf", icon: FileDown, en: "Compress a PDF", hi: "PDF का आकार घटाएँ" },
      { href: "/tools/docverse/compress-image-20kb", icon: Image, en: "Resize a photo to 20 KB", hi: "फ़ोटो को 20 KB तक छोटा करें" },
    ],
  },
  {
    id: "businesses",
    title: { en: "Sellers & small businesses", hi: "विक्रेता और छोटे कारोबार" },
    icon: Store,
    accent: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300",
    links: [
      { href: "/tools/business/marketplace-seller-payout", icon: Wallet, en: "Check a seller payout", hi: "सेलर पेआउट जाँचें" },
      { href: "/tools/business/invoice-generator", icon: ReceiptText, en: "Create an invoice", hi: "इनवॉइस बनाएँ" },
    ],
  },
  {
    id: "creators",
    title: { en: "Creators & marketers", hi: "क्रिएटर और मार्केटर" },
    icon: Megaphone,
    accent: "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300",
    links: [
      { href: "/tools/media", icon: Film, en: "Open media tools", hi: "मीडिया टूल खोलें" },
      { href: "/tools/seo/utm-builder", icon: Link2, en: "Build a campaign link", hi: "कैंपेन लिंक बनाएँ" },
    ],
  },
  {
    id: "households",
    title: { en: "Money & public services", hi: "पैसे और सरकारी योजनाएँ" },
    icon: Landmark,
    accent: "bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
    links: [
      { href: "/moneyverse", icon: Calculator, en: "Explore money tools", hi: "पैसों से जुड़े टूल देखें" },
      { href: "/yojanaverse", icon: ScrollText, en: "Explore government schemes", hi: "सरकारी योजनाएँ देखें" },
    ],
  },
  {
    id: "language-users",
    title: { en: "Hindi & language tools", hi: "हिंदी और भाषा के टूल" },
    icon: BookOpen,
    accent: "bg-teal-100 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300",
    links: [
      { href: "/bhashaverse", icon: Languages, en: "Type and convert Hindi text", hi: "हिंदी टाइप करें और टेक्स्ट बदलें" },
      { href: "/tools/text", icon: TextCursorInput, en: "Explore text tools", hi: "टेक्स्ट टूल देखें" },
    ],
  },
  {
    id: "readers",
    title: { en: "News & guides", hi: "ख़बरें और गाइड" },
    icon: Newspaper,
    accent: "bg-slate-100 text-slate-700 dark:bg-slate-400/15 dark:text-slate-300",
    links: [
      { href: "/news", icon: Newspaper, en: "Read the latest news", hi: "ताज़ा ख़बरें पढ़ें" },
      { href: "/guides", icon: BookOpen, en: "Browse practical guides", hi: "काम के गाइड देखें" },
    ],
  },
] as const;

export function AudienceEntryPoints({
  locale,
  disabledPaths,
  featured = false,
}: {
  locale: AppLocale;
  disabledPaths: string[];
  featured?: boolean;
}) {
  const availableAudiences = audiences.map((audience) => ({
    ...audience,
    links: [...audience.links].filter(({ href }) => !disabledPaths.includes(href)),
  })).filter(({ links }) => links.length > 0);

  if (!availableAudiences.length) return null;

  return (
    <section
      aria-labelledby="tool-audiences-title"
      className={featured
        ? "space-y-6 rounded-3xl border border-border/70 bg-card/85 p-5 shadow-sm md:p-8"
        : "rounded-[1.75rem] border border-primary/15 bg-[radial-gradient(ellipse_at_top_left,hsl(var(--primary)/0.10),transparent_65%)] p-3.5 shadow-sm sm:p-6 lg:p-8"}
    >
      <div className={featured
        ? "flex flex-wrap items-end justify-between gap-4"
        : "mb-4 px-1 sm:mb-6 sm:px-0"}
      >
        <h2
          id="tool-audiences-title"
          className={featured
            ? "flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight md:text-3xl"
            : "font-display text-[1.65rem] font-semibold leading-tight tracking-tight text-foreground sm:text-4xl"}
        >
          {featured && (
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary md:size-9">
              <LayoutGrid className="size-4 md:size-[1.125rem]" />
            </span>
          )}
          <span>{locale === "hi" ? "आज आपको क्या करना है?" : "What do you need to do?"}</span>
        </h2>
        {featured && (
          <LocaleLink
            href="/tools/all"
            locale={locale}
            prefetch={false}
            onClick={() => trackToolEvent("audience_entry_clicked", { tool_slug: "tools/all", module_hub: "directory" })}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition hover:bg-primary/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {locale === "hi" ? "सभी टूल देखें" : "Browse all tools"}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </LocaleLink>
        )}
      </div>
      <ul className={cn(
        "grid lg:grid-cols-4",
        featured ? "gap-3 min-[360px]:grid-cols-2" : "gap-2.5 min-[380px]:grid-cols-2 sm:gap-4",
      )}>
        {availableAudiences.map(({ id, title, icon: Icon, accent, links }) => (
          <li
            key={id}
            className={cn(
              "flex min-w-0 flex-col rounded-2xl border transition",
              featured
                ? "border-border/60 bg-background/80 p-2.5 focus-within:border-primary/40 hover:border-primary/40 hover:bg-muted/30 hover:shadow-sm sm:p-3.5"
                : "border-border/80 bg-card p-2.5 shadow-sm focus-within:border-primary/35 hover:border-primary/35 sm:p-4",
            )}
          >
            <h3 className={cn(
              "mb-2.5 flex flex-col gap-2 text-sm leading-snug text-card-foreground sm:mb-3 sm:flex-row sm:items-center sm:gap-3",
              featured ? "font-bold" : "font-semibold",
            )}>
              <span aria-hidden="true" className={cn(
                "grid shrink-0 place-items-center rounded-xl",
                featured
                  ? "size-8 bg-foreground/[0.06] text-foreground"
                  : cn("size-9 sm:size-10", accent),
              )}>
                <Icon className={featured ? "size-4" : "size-[1.125rem]"} />
              </span>
              <span className="hyphens-auto break-words">{title[locale]}</span>
            </h3>
            <ul className="mt-auto divide-y divide-border/70 border-t border-border/70 pt-0.5">
              {links.map(({ icon: LinkIcon, href, ...label }) => (
                <li key={href}>
                  <LocaleLink
                    href={href}
                    locale={locale}
                    prefetch={false}
                    onClick={() => trackToolEvent("audience_entry_clicked", {
                      tool_slug: href.slice(1),
                      module_hub: id,
                    })}
                    className="group flex min-h-11 items-center gap-1.5 rounded-lg px-1 py-1.5 text-[0.8125rem] font-medium leading-snug text-foreground/75 transition-colors hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:gap-2 sm:px-2 sm:text-sm"
                  >
                    {featured && (
                      <LinkIcon
                        aria-hidden="true"
                        className="size-3.5 shrink-0 text-foreground"
                      />
                    )}
                    <span className="min-w-0 break-words">{label[locale]}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className={cn(
                        "ml-auto size-3.5 shrink-0 text-foreground transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                        featured && "hidden sm:block",
                      )}
                    />
                  </LocaleLink>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
