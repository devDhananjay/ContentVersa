import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolEditorialAd } from "@/components/ads/tool-editorial-ad";
import { SCHEME_BRIEFS } from "@/lib/yojanaverse/scheme-briefs";
import { YojanaSchemeDetails } from "@/components/yojanaverse/yojana-scheme-details";
import { PageBack } from "@/components/site/page-back";
import { YmylDisclaimer } from "@/components/seo/ymyl-disclaimer";
import { withLocalePrefix } from "@/lib/i18n/config";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { buildMetadata } from "@/lib/seo";
import { VERIFIED_SCHEMES } from "@/lib/yojanaverse/schemes";

type SchemePageProps = { params: Promise<{ scheme: string }> };

export async function generateMetadata({ params }: SchemePageProps): Promise<Metadata> {
  const { scheme: id } = await params;
  const scheme = VERIFIED_SCHEMES.find((entry) => entry.id === id);
  if (!scheme) return {};

  const locale = await getRequestLocale();
  return buildMetadata({
    title: `${scheme.name} — YojanaVerse`,
    description: SCHEME_BRIEFS[scheme.id].overview,
    path: withLocalePrefix(`/yojanaverse/${id}`, locale),
    locale,
  });
}

export default async function YojanaSchemePage({ params }: SchemePageProps) {
  const { scheme: id } = await params;
  const scheme = VERIFIED_SCHEMES.find((entry) => entry.id === id);
  if (!scheme) notFound();

  const locale = await getRequestLocale();
  return (
    <div className="mx-auto w-[calc(100%-2rem)] space-y-6 py-7 sm:w-[calc(100%-3rem)] lg:w-[85%] lg:py-9">
      <PageBack
        href={`${withLocalePrefix("/yojanaverse", locale)}#scheme-finder`}
        label={locale === "hi" ? "सभी योजनाएँ" : "All schemes"}
      />
      <YojanaSchemeDetails scheme={scheme} advertisement={<ToolEditorialAd slotKey="inArticle" />} />
      <YmylDisclaimer kind="schemes" />
    </div>
  );
}
