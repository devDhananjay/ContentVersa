import { ArrowRight, ChartNoAxesCombined } from "lucide-react";
import { BandAd } from "@/components/ads/band-ad";
import { PageBack } from "@/components/site/page-back";
import { LocaleLink } from "@/components/i18n/locale-link";
import { FinanceHubLive } from "./finance-hub-live";
import { FinanceToolShortcuts } from "./finance-tool-shortcuts";
import { MarketChart } from "./market-chart";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getFinanceHubDataCached } from "@/lib/finance/data";

const shortcuts = [
  { href: "#market-chart", en: "Market chart", hi: "बाज़ार चार्ट" },
  { href: "#finance-tools", en: "Daily tools", hi: "ज़रूरी टूल" },
  { href: "/goldverse", en: "Gold & silver", hi: "सोना और चांदी" },
  { href: "/moneyverse", en: "MoneyVerse", hi: "MoneyVerse" },
  { href: "/guides/money", en: "Money guides", hi: "पैसे की गाइड" },
];

export async function FinanceBrowseShell({ children }: { children: React.ReactNode }) {
  const [hub, locale] = await Promise.all([
    getFinanceHubDataCached().catch(() => null),
    getRequestLocale(),
  ]);
  const dict = getDictionary(locale);

  return (
    <div className="container space-y-5 py-5 sm:space-y-6 sm:py-7">
      <section aria-labelledby="finance-title" className="overflow-hidden rounded-[1.5rem] border border-[#384969] bg-[#202d46] text-white shadow-sm">
        <div className="bg-[radial-gradient(ellipse_at_top_right,_#415475_0%,_transparent_70%)] p-4 sm:p-6">
          <PageBack href="/" label={t(dict, "common.home")} tone="onDark" className="mb-2 sm:mb-3" />
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0">
              <span className="mb-1.5 inline-flex w-fit items-center gap-1.5 rounded-full border border-[#f0c992]/35 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#f4d8a9]">
                <span aria-hidden="true" className="cricket-tricolor-dot size-2 shrink-0 rounded-full" />
                {locale === "hi" ? "मार्केट · लाइव" : "Markets · Live"}
              </span>
              <h1 id="finance-title" className="flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-white/15 bg-white/10 text-[#f4d8a9] sm:size-10"><ChartNoAxesCombined aria-hidden="true" className="size-5" /></span>
                {t(dict, "hubs.financeTitle")}
              </h1>
              <p className="mt-2 max-w-xl text-xs leading-snug text-slate-100 sm:text-sm">{t(dict, "hubs.financeSub")}</p>
            </div>
            <nav aria-label={locale === "hi" ? "फ़ाइनेंस शॉर्टकट" : "Finance shortcuts"} className="flex flex-wrap gap-1.5">
              {shortcuts.map(({ href, en, hi }) => {
                const Link = href.startsWith("#") ? "a" : LocaleLink;
                return <Link key={href} href={href} className="group inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/20 bg-white/5 px-2.5 text-xs font-semibold hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
                  {locale === "hi" ? hi : en}
                  <ArrowRight className="size-3 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
                </Link>;
              })}
            </nav>
          </div>
        </div>
      </section>

      <FinanceHubLive initialData={hub}>
        <FinanceToolShortcuts hindi={locale === "hi"} />
        <MarketChart />
      </FinanceHubLive>
      {hub && <BandAd slotKey="horizontal" placement="finance-after-markets" />}
      <div className="border-t border-border/60 pt-5">{children}</div>
    </div>
  );
}
