"use client";

import Link from "next/link";
import {
  ArrowRight,
  CandlestickChart,
  CircleDollarSign,
  CreditCard,
  Gauge,
  Gem,
  HandCoins,
  Landmark,
  PieChart,
  PiggyBank,
  Receipt,
  Rocket,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { MONEY_TOPICS, moneyTopicPath } from "@/lib/finance/money-topics";
import { resolvedPublicHref } from "@/lib/seo/content-redirects";
import { useDictionary } from "@/components/i18n/use-dictionary";

const TOPIC_ICONS: Record<string, LucideIcon> = {
  "gold-price-today": CircleDollarSign,
  "silver-price-today": Gem,
  sip: TrendingUp,
  "mutual-funds": PieChart,
  stocks: CandlestickChart,
  ipo: Rocket,
  fd: Landmark,
  rd: PiggyBank,
  loans: HandCoins,
  "credit-cards": CreditCard,
  "credit-score": Gauge,
  tax: Receipt,
};

export function MoneyTopicsGrid({
  title,
  subtitle,
}: {
  title?: string;
  subtitle?: string;
}) {
  const { t } = useDictionary();
  const resolvedTitle = title ?? t("hubs.financeMoneyGuidesTitle");
  const resolvedSubtitle = subtitle ?? t("hubs.financeMoneyGuidesSub");

  return (
    <section id="money-guides" className="space-y-4">
      <div>
        <h2 className="font-display text-xl font-bold tracking-tight md:text-2xl">
          {resolvedTitle}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{resolvedSubtitle}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {MONEY_TOPICS.map((topic) => {
          const Icon = TOPIC_ICONS[topic.slug] ?? CircleDollarSign;
          return (
            <Link
              key={topic.slug}
              href={resolvedPublicHref(moneyTopicPath(topic.slug))}
              prefetch
              className="group flex gap-3 rounded-2xl border border-border/60 bg-card p-4 text-foreground shadow-sm transition-colors hover:border-emerald-600/40 hover:bg-emerald-50/70 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/10"
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-600/20 bg-emerald-600/10 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                aria-hidden
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  {topic.eyebrow}
                </p>
                <h3 className="mt-1 font-display text-base font-semibold tracking-tight text-foreground group-hover:text-emerald-800 dark:group-hover:text-emerald-200">
                  {topic.shortTitle}
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {topic.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {t("hubs.openGuide")}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
