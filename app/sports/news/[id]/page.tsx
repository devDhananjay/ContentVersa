import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PageBack } from "@/components/site/page-back";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { getCricketNewsDetail } from "@/lib/sports/data";
import { buildMetadata, SITE } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { timeAgo } from "@/lib/utils";
import { BandAd } from "@/components/ads/band-ad";
import { ArrowRight } from "lucide-react";
import { publicSportsCredit, publicSportsImage } from "@/lib/sports/public-presentation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const article = await getCricketNewsDetail(Number(id));
  if (!article) return buildMetadata({ title: "Cricket News", noIndex: true });
  return buildMetadata({
    title: article.headline,
    description: article.intro || article.headline,
    path: `/sports/news/${article.id}`,
    image: publicSportsImage(article.imageUrl),
    type: "article",
    publishedTime: article.publishedAt,
    noIndex: !article.fullStory,
  });
}

export default async function CricketNewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const newsId = Number(id);
  if (!Number.isFinite(newsId)) redirect("/sports");

  const article = await getCricketNewsDetail(newsId);
  if (!article) redirect("/sports");

  const mid = Math.max(1, Math.floor(article.content.length / 2));
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const image = publicSportsImage(article.imageUrl);
  const credit = publicSportsCredit(article.source);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.headline,
    description: article.intro || article.headline,
    datePublished: article.publishedAt,
    dateModified: article.publishedAt,
    mainEntityOfPage: `${SITE.url}/sports/news/${newsId}`,
    ...(image ? { image: [new URL(image, SITE.url).href] } : {}),
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
    },
  };

  return (
    <div className="container py-8 md:py-12">
      {article.fullStory && <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />}
      <div className="flex items-start justify-center gap-4 lg:gap-6 xl:gap-8">
        <article className="min-w-0 w-full max-w-3xl">
          <PageBack
            href="/sports"
            label={t(dict, "hubs.sportsTitle")}
            className="mb-6"
          />

          {article.context && (
            <Badge variant="neon" className="mb-3">
              {article.context}
            </Badge>
          )}

          <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
            {article.headline}
          </h1>

          <p className="mt-3 text-sm text-muted-foreground">
            {timeAgo(article.publishedAt)}
            {credit ? ` · Based on reporting by ${credit}` : ""}
            {!article.fullStory && (locale === "hi" ? " · संक्षिप्त अपडेट" : " · News brief")}
          </p>

          {image && (
            <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl bg-muted">
              <Image
                src={image}
                alt={article.headline}
                fill
                priority
                sizes="(min-width: 768px) 768px, 100vw"
                className="object-cover"
                unoptimized
              />
            </div>
          )}

          <div className="prose prose-neutral dark:prose-invert max-w-none mt-8">
            {article.content.map((para, i) => (
              <div key={i}>
                <p className="text-base leading-relaxed text-foreground/90 mb-4">
                  {para}
                </p>
                {article.fullStory && article.content.length >= 5 && i === mid - 1 && (
                  <BandAd slotKey="inArticle" placement="sports-article-body" className="not-prose" />
                )}
              </div>
            ))}
          </div>

          {article.matchHref && (
            <Link href={article.matchHref} className="mt-2 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
              {locale === "hi" ? "मैच स्कोरकार्ड" : "View match scorecard"}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          )}

          {article.fullStory && <BandAd slotKey="hub" placement="sports-article-footer" />}

          <p className="mt-10 pt-6 border-t text-xs text-muted-foreground">
            For editorial opinion and community discussion,{" "}
            <Link
              href="/category/sports"
              className="underline hover:text-foreground"
            >
              read sports blogs on ContentVerse India
            </Link>
            .
          </p>
        </article>


      </div>
    </div>
  );
}
