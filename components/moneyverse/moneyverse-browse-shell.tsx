"use client";

import { ArrowRight, BookOpen, FileSearch, ScanLine, Wallet } from "lucide-react";
import { usePathname } from "next/navigation";
import { PageBack } from "@/components/site/page-back";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { withLocalePrefix } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/moneyverse", label: "hubs.moneyTabExpenses", icon: Wallet, en: "Track spending and plan budgets", hi: "खर्च दर्ज करें और बजट बनाएँ" },
  { href: "/moneyverse/screenshot-scan", label: "hubs.moneyTabScan", icon: ScanLine, en: "Read a UPI payment screenshot", hi: "UPI पेमेंट का स्क्रीनशॉट पढ़ें" },
  { href: "/moneyverse/bank-statement-analyzer", label: "hubs.moneyTabBank", icon: FileSearch, en: "Review a statement PDF", hi: "बैंक स्टेटमेंट PDF की समीक्षा करें" },
  { href: "/finance#money-guides", label: "hubs.moneyTabGuides", icon: BookOpen, en: "Learn about SIP, tax and credit", hi: "SIP, टैक्स और क्रेडिट समझें" },
] as const;

export function MoneyVerseBrowseShell({ children }: { children: React.ReactNode }) {
  const { t, locale } = useDictionary();
  const pathname = usePathname();
  const home = pathname === withLocalePrefix("/moneyverse", locale);

  return (
    <div className="container space-y-5 py-5 sm:space-y-7 sm:py-8">
      <PageBack href={home ? "/" : "/moneyverse"} label={home ? t("common.home") : t("hubs.moneyTitle")} />
      {home && (
        <header className="space-y-3 rounded-3xl border bg-gradient-to-br from-card via-card to-emerald-500/10 p-5 sm:p-9">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl border border-emerald-600/20 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
            <Wallet aria-hidden="true" className="size-5" />
          </span>
          <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">{t("hubs.moneyTitle")}</h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{t("hubs.moneySub")}</p>
        </header>
      )}

      <nav aria-label={locale === "hi" ? "मनीवर्स के टूल" : "MoneyVerse tools"}
        className={home ? "grid grid-cols-2 gap-2 lg:grid-cols-4" : "flex flex-wrap gap-2"}>
        {TABS.map(({ href, label, icon: Icon, en, hi }) => {
          const active = pathname === withLocalePrefix(href, locale);
          return (
            <LocaleLink key={href} href={active && home ? "/moneyverse#money-workspace" : href} prefetch={false} aria-current={active ? "page" : undefined}
              className={cn("group flex min-h-11 min-w-0 gap-2 border text-sm font-semibold transition-colors hover:border-foreground/30",
                home ? "flex-col rounded-2xl p-3 sm:p-4" : "items-center rounded-full px-3 py-2",
                active ? "border-foreground/20 bg-muted/60" : "bg-card")}>
              <span className="flex min-w-0 items-start gap-2">
                <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-800 dark:text-emerald-300" />
                <span className="min-w-0 break-words leading-snug">{t(label)}</span>
              </span>
              {home && (
                <>
                  <span className="flex-1 text-xs font-normal leading-relaxed text-muted-foreground">{locale === "hi" ? hi : en}</span>
                  <ArrowRight aria-hidden="true" className="size-4 text-muted-foreground" />
                </>
              )}
            </LocaleLink>
          );
        })}
      </nav>

      {children}
    </div>
  );
}
