import type { Metadata } from "next";
import { FinanceBlogSection } from "@/components/finance/finance-blog-section";
import { MoneyTopicsGrid } from "@/components/finance/money-topics-grid";
import { LocaleLink } from "@/components/i18n/locale-link";
import { ArrowRight, Banknote, BookOpen, Calculator, ChartNoAxesCombined, Coins, Wallet } from "lucide-react";
import { HubJsonLd } from "@/components/seo/hub-json-ld";
import { RelatedHubs } from "@/components/seo/related-hubs";
import { BandAd } from "@/components/ads/band-ad";
import { InlineDisplayAd } from "@/components/ads/inline-display-ad";
import { VidyoraPartnerAd } from "@/components/partners/vidyora-partner-ad";
import { HubPushCta } from "@/components/engagement/hub-push-cta";
import { getBlogsByCategoryHybrid } from "@/lib/data/blog-db";
import { hubBreadcrumbJsonLd, hubCollectionJsonLd } from "@/lib/seo/hub-seo";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { withLocalePrefix } from "@/lib/i18n/config";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";

const financeGuides = [
  { href: "/goldverse", en: "Gold prices", hi: "सोने के भाव", icon: Coins },
  { href: "/guides/money/sip-calculator-india-beginners-guide", en: "SIP guide", hi: "SIP गाइड", icon: ChartNoAxesCombined },
  { href: "/guides/money/fd-vs-rd-india-guide", en: "FD vs RD", hi: "FD बनाम RD", icon: BookOpen },
  { href: "/guides/money/salary-tax-calculator-india-guide", en: "Income tax", hi: "आयकर", icon: Banknote },
  { href: "/moneyverse", en: "MoneyVerse", hi: "MoneyVerse", icon: Wallet },
  { href: "/tools", en: "Calculators", hi: "कैलकुलेटर", icon: Calculator },
];

export const dynamic = "force-dynamic";

const financeMetadata = {
  path: "/finance",
  titleEn: "Nifty, Sensex & Personal Finance Tools",
  titleHi: "निफ्टी, सेंसेक्स और पर्सनल फ़ाइनेंस टूल",
  descriptionEn: "Track Nifty 50, Sensex, market movers and stock charts with IST quote times. Explore money guides and free SIP, EMI and salary tax calculators.",
  descriptionHi: "निफ्टी 50, सेंसेक्स, शेयरों के भाव और चार्ट देखें। SIP, EMI, सैलरी टैक्स कैलकुलेटर और पैसे की गाइड इस्तेमाल करें।",
  image: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1600",
};

export function generateMetadata(): Promise<Metadata> {
  return buildLocaleHubMetadata(financeMetadata);
}

export default async function FinanceHubPage() {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const path = withLocalePrefix(financeMetadata.path, locale);
  const name = locale === "hi" ? financeMetadata.titleHi : financeMetadata.titleEn;
  const description = locale === "hi" ? financeMetadata.descriptionHi : financeMetadata.descriptionEn;
  const blogs = await getBlogsByCategoryHybrid("finance");

  return (
    <>
      <HubJsonLd blocks={[hubCollectionJsonLd({ name, description, path }), hubBreadcrumbJsonLd(name, path)]} />
      <section aria-labelledby="finance-reading" className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm">
        <div className="border-b border-[#dce3ee] bg-[#f2f5fb] px-4 py-3 sm:px-5 dark:border-blue-400/15 dark:bg-[#182336]">
          <h2 id="finance-reading" className="font-display text-lg font-bold">{t(dict, "hubs.financeEditorialTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t(dict, "hubs.financeEditorialBody")}</p>
        </div>
        <ul className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 sm:p-4">
          {financeGuides.map(({ href, en, hi, icon: Icon }) => (
            <li key={href} className="min-w-0">
              <LocaleLink href={href} className="group flex min-h-10 items-center gap-1.5 rounded-lg border border-border/70 bg-background/65 px-2 py-1.5 text-xs font-semibold hover:border-blue-400/50 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:gap-2 sm:px-3 sm:text-sm dark:hover:bg-blue-400/10">
                <Icon className="size-4 shrink-0 text-[#456591] dark:text-blue-200" aria-hidden="true" />
                <span className="flex-1">{locale === "hi" ? hi : en}</span>
                <ArrowRight className="size-3.5 shrink-0 text-[#5274a6] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 dark:text-blue-200" aria-hidden="true" />
              </LocaleLink>
            </li>
          ))}
        </ul>
      </section>
      <MoneyTopicsGrid />
      <InlineDisplayAd placement="finance-after-money-guides" />
      <HubPushCta
        title={t(dict, "hubs.financePushTitle")}
        description={t(dict, "hubs.financePushDesc")}
      />
      <div className="container flex justify-center py-6">
        <VidyoraPartnerAd slotId="finance-after-money-guides" variant="card" />
      </div>
      <FinanceBlogSection blogs={blogs} />
      {blogs.length > 0 && <BandAd slotKey="hub" placement="finance-after-editorial" />}
      <RelatedHubs current="finance" contained />
    </>
  );
}
