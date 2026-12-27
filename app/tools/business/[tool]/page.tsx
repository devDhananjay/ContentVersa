import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { allBusinessToolsMeta, BUSINESS_TOOLS_PATH } from "@/lib/tools/business-tools";
import { BusinessToolClient } from "../business-tool-client";

type Props = { params: Promise<{ tool: string }> };

const bySlug = new Map(allBusinessToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
export const dynamicParams = true;

export function generateStaticParams() {
  return allBusinessToolsMeta.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${BUSINESS_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function BusinessToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  const sellerTools = ["marketplace-seller-profit", "marketplace-seller-payout", "invoice-generator"];
  const isSellerTool = sellerTools.includes(slug);
  const allRelated = allBusinessToolsMeta.filter((t) => t.slug !== slug);
  const related = isSellerTool
    ? [
        ...allRelated.filter((t) => sellerTools.includes(t.slug)),
        ...allRelated.filter((t) => !sellerTools.includes(t.slug)),
      ].slice(0, 8)
    : allRelated.slice(0, 8);
  const locale = slug === "marketplace-seller-profit" ? await getRequestLocale() : "en";
  return (
    <VerseToolShell
      tool={tool}
      hubTitle="BizVerse Business Tools"
      hubPath={BUSINESS_TOOLS_PATH}
      related={related}
      moreRelated={allBusinessToolsMeta}
    >
      <BusinessToolClient slug={slug} />
      {slug === "marketplace-seller-profit" && (
        <aside className="rounded-xl border border-primary/25 bg-primary/[0.04] p-4 text-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold">{locale === "hi" ? "मार्केटप्लेस सेटलमेंट CSV है?" : "Already have a marketplace settlement CSV?"}</p>
            <p className="text-xs text-muted-foreground">
              {locale === "hi"
                ? "ब्राउज़र में अनुमानित और प्राप्त पेआउट, रिटर्न, RTO और कटौतियों की तुलना करें।"
                : "Compare expected and received payouts, returns, RTOs and deductions in your browser."}
            </p>
          </div>
          <Link
            href={withLocalePrefix(`${BUSINESS_TOOLS_PATH}/marketplace-seller-payout`, locale)}
            className="inline-flex items-center rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            {locale === "hi" ? "सेलर पेआउट जाँचें" : "Open Seller Payout Check"}<InlineForwardArrow />
          </Link>
        </aside>
      )}
    </VerseToolShell>
  );
}
