"use client";

import Link from "next/link";
import {
  ArrowRight, Calculator, Compass, FileText, Gauge,
  HeartPulse, Image as ImageIcon, Landmark, Ruler, Sparkles, type LucideIcon,
} from "lucide-react";
import { useLocale } from "@/components/i18n/use-dictionary";
import { withLocalePrefix } from "@/lib/i18n/config";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { ToolRelatedIcon } from "./tool-related-links";

function suggestionIcon(slug: string): LucideIcon | null {
  if (/bmi|health|calorie|heart|hba1c|glucose|sleep|waist|pregnan|water-intake/.test(slug)) return HeartPulse;
  if (/loan|tax|salary|finance|interest|price|profit|discount|invoice|gold/.test(slug)) return Landmark;
  if (/image|photo|video|media/.test(slug)) return ImageIcon;
  if (/pdf|text|document|word|json/.test(slug)) return FileText;
  if (/speed|pressure|temperature|rpm|frequency|energy|watt/.test(slug)) return Gauge;
  if (/convert|meter|metre|feet|inch|length|area|volume|-to-/.test(slug)) return Ruler;
  if (/calc|percent|ratio|sum|average/.test(slug)) return Calculator;
  return null;
}

export function RelatedToolsNav({
  hubTitle,
  hubPath,
  items,
  additionalItems = [],
  showViewAll = false,
}: {
  hubTitle: string;
  hubPath: string;
  items: Array<{ slug: string; title: string }>;
  additionalItems?: Array<{ slug: string; title: string }>;
  showViewAll?: boolean;
}) {
  const locale = useLocale();
  const hi = locale === "hi";
  const title = hi ? `${hubTitle} के संबंधित टूल` : `Related ${hubTitle} tools`;
  const moreTitle = hi ? `${hubTitle} के और टूल` : `More ${hubTitle} tools`;

  if (!items.length && !additionalItems.length && !showViewAll) return null;

  const track = (slug: string) =>
    trackToolEvent("related_tool_clicked", {
      tool_slug: slug,
      module_hub: hubPath,
    });

  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-[#e5d9c7] bg-card shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] dark:border-white/10 dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]">
      {items.length > 0 && (
        <nav aria-label={title}>
          <div className="flex items-center gap-3.5 border-b border-[#eadfce] bg-gradient-to-r from-[hsl(var(--saffron)/0.16)] via-[#faf7f1] to-card px-5 py-5 sm:gap-4 sm:px-7 sm:py-6 dark:border-white/10 dark:via-card">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md ring-1 ring-black/5 sm:size-12 dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
              <Sparkles className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
                {hi ? "आगे खोजें" : "Continue exploring"}
              </p>
              <h2 className="font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {title}
              </h2>
            </div>
          </div>

          <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
            {items.map(({ slug, title: label }) => {
              const href = `${hubPath}/${slug}`;
              const Icon = suggestionIcon(slug);
              return (
                <li key={slug} className="min-w-0">
                  <Link
                    href={withLocalePrefix(href, locale)}
                    prefetch={false}
                    onClick={() => track(slug)}
                    className="group flex h-full min-h-[5.25rem] items-center gap-3 rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] p-3.5 shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] hover:shadow-[0_10px_24px_-14px_rgba(112,76,32,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:from-white/[0.05] dark:to-white/[0.02] dark:hover:border-[#d8b98e]/50"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] transition-colors group-hover:bg-[#20212b] group-hover:text-[#f4c98d] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995] dark:group-hover:bg-[#f0c992] dark:group-hover:text-[#20212b]" aria-hidden="true">
                      {Icon ? <Icon className="size-[18px]" /> : <ToolRelatedIcon href={href} className="size-[18px]" />}
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-foreground [overflow-wrap:anywhere]">
                      {label}
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transform-none" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {additionalItems.length > 0 && (
        <nav
          aria-label={moreTitle}
          className="border-t border-[#eadfce] bg-[#fcfaf6]/80 px-4 py-5 sm:px-6 sm:py-6 dark:border-white/10 dark:bg-white/[0.015]"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <Compass className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              {moreTitle}
            </h2>
          </div>
          <ul className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3">
            {additionalItems.map(({ slug, title: label }) => {
              const href = `${hubPath}/${slug}`;
              const Icon = suggestionIcon(slug);
              return (
                <li key={slug} className="min-w-0 border-b border-[#ece4d8] dark:border-white/10">
                  <Link
                    href={withLocalePrefix(href, locale)}
                    prefetch={false}
                    onClick={() => track(slug)}
                    className="group flex h-full min-h-16 items-center justify-between gap-3 rounded-lg px-2 py-3 text-[13px] font-medium leading-snug text-foreground/80 transition-colors hover:bg-[#f5ecdd] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:hover:bg-white/[0.06]"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] transition-colors group-hover:bg-[#20212b] group-hover:text-[#f4c98d] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995] dark:group-hover:bg-[#f0c992] dark:group-hover:text-[#20212b]" aria-hidden="true">
                      {Icon ? <Icon className="size-[18px]" /> : <ToolRelatedIcon href={href} className="size-[18px]" />}
                    </span>
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{label}</span>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground/70 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {showViewAll && (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#eadfce] px-5 py-4 sm:flex-row sm:px-7 dark:border-white/10">
          <p className="text-center text-sm text-muted-foreground sm:text-left">
            {hi ? "इस श्रेणी के बाकी टूल भी देखें।" : "Discover everything else in this category."}
          </p>
          <Link
            href={withLocalePrefix(hubPath, locale)}
            prefetch={false}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#20212b] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#343542] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:w-auto dark:bg-[#f0c992] dark:text-[#20212b] dark:hover:bg-[#f7d9b1]"
          >
            {hi ? `सभी ${hubTitle} टूल देखें` : `View all ${hubTitle} tools`}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
