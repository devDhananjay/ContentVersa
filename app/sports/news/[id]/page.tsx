import { notFound } from "next/navigation";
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
import { getStoredCricketNewsReports } from "@/lib/sports/news-db";
import { HubJsonLd } from "@/components/seo/hub-json-ld";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const article = /^[1-9]\d*$/.test(id) ? await getCricketNewsDetail(Number(id)) : null;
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
  if (!/^[1-9]\d*$/.test(id)) notFound();
  const article = await getCricketNewsDetail(Number(id));
  if (!article) notFound();

  const mid = Math.max(1, Math.floor(article.content.length / 2));
  const [locale, latest] = await Promise.all([getRequestLocale(), getStoredCricketNewsReports(5).catch(() => [])]);
  const related = latest.filter((story) => story.id !== article.id).slice(0, 4);
  const dict = getDictionary(locale);
  const image = publicSportsImage(article.imageUrl);
  const credit = publicSportsCredit(article.source);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.headline,
    description: article.intro || article.headline,
    datePublished: article.publishedAt,
    mainEntityOfPage: new URL("/sports/news/" + article.id, SITE.url).href,
    inLanguage: "en",
    articleSection: "Cricket",
    ...(image ? { image: [new URL(image, SITE.url).href] } : {}),
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
    },
  };
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Sports", item: new URL("/sports", SITE.url).href },
      { "@type": "ListItem", position: 2, name: "Cricket News", item: new URL("/sports/news", SITE.url).href },
      { "@type": "ListItem", position: 3, name: article.headline, item: jsonLd.mainEntityOfPage },
    ],
  };

  return (
    <div className="container py-8 md:py-12">
      <HubJsonLd blocks={article.fullStory ? [breadcrumbs, jsonLd] : [breadcrumbs]} />
      <div className="flex items-start justify-center gap-4 lg:gap-6 xl:gap-8">
        <article className="min-w-0 w-full max-w-3xl">
          <PageBack
            href="/sports/news"
            label={t(dict, "hubs.sportsCricketNews")}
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
            <time dateTime={article.publishedAt} title={timeAgo(article.publishedAt)}>
              {new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" })
                .format(new Date(article.publishedAt))} IST
            </time>
            {credit ? ` · Based on reporting by ${credit}` : ""}
            {!article.fullStory && (locale === "hi" ? " · संक्षिप्त अपडेट" : " · News brief")}
          </p>
          {article.fullStory && article.intro && !article.content[0]?.includes(article.intro) && (
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{article.intro}</p>
          )}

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

          {related.length > 0 && (
            <section className="mt-8 border-t pt-6" aria-labelledby="more-cricket-news">
              <h2 id="more-cricket-news" className="font-display text-xl font-bold">Latest cricket reports</h2>
              <ul className="mt-3 space-y-3">
                {related.map((story) => (
                  <li key={story.id}>
                    <Link href={"/sports/news/" + story.id} className="font-medium underline-offset-4 hover:underline">
                      {story.headline}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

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
