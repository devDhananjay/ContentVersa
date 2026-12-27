import { notFound, redirect } from "next/navigation";
import { ArrowRight, Flame, PenSquare, Tag, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BlogCard } from "@/components/blog/blog-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CategoryLiveFeedGrid } from "@/components/feeds/category-live-feed-grid";
import { TopWritersPanel } from "@/components/category/top-writers";
import { CATEGORIES, getCategoryBySlug } from "@/lib/data/categories";
import { getBlogsByCategoryHybrid } from "@/lib/data/blog-db";
import { getTopWritersForCategoryCached } from "@/lib/data/top-writers";
import { getCategoryFeed } from "@/lib/feeds/data";
import { CategorySubscribeButton } from "@/components/category/category-subscribe-button";
import { GoogleAdSense } from "@/components/ads/google-adsense";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { PageBack } from "@/components/site/page-back";
import { LocaleLink } from "@/components/i18n/locale-link";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { htmlLang, withLocalePrefix } from "@/lib/i18n/config";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { buildMetadata, SITE } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return buildMetadata({ title: "Category", noIndex: true });

  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const name = t(dict, `categories.${cat.slug}`, cat.name);
  const description = t(dict, `catDesc.${cat.slug}`, cat.description);

  const [blogs, feed] = await Promise.all([
    getBlogsByCategoryHybrid(slug),
    getCategoryFeed(slug),
  ]);
  const feedCount = feed?.items?.length ?? 0;
  const thin = blogs.length === 0 && feedCount === 0;
  const path = `/category/${cat.slug}`;

  return buildMetadata({
    title: locale === "hi" ? `${name} के लेख` : `${name} Articles`,
    description,
    path: withLocalePrefix(path, locale),
    image: cat.banner,
    // Empty category hubs look like soft 404s to Google.
    noIndex: thin,
    alternates: thin ? undefined : buildHreflangAlternates(path),
  });
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "finance") redirect("/finance");
  const cat = getCategoryBySlug(slug);
  if (!cat) return notFound();

  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const name = t(dict, `categories.${cat.slug}`, cat.name);
  const description = t(dict, `catDesc.${cat.slug}`, cat.description);

  const [blogs, topWriters, feed] = await Promise.all([
    getBlogsByCategoryHybrid(slug),
    getTopWritersForCategoryCached(slug, 5),
    getCategoryFeed(slug),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${name} · ContentVerse India`,
    description,
    url: `${SITE.url}${withLocalePrefix(`/category/${cat.slug}`, locale)}`,
    inLanguage: htmlLang(locale),
    numberOfItems: blogs.length,
    isPartOf: {
      "@type": "WebSite",
      name: SITE.name,
      url: SITE.url,
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="relative h-[min(380px,42vh)] sm:h-[min(420px,48vh)] overflow-hidden">
        <Image
          src={cat.banner}
          alt={name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/40" />
        <div className="absolute inset-0 bg-gradient-to-br from-neon-blue/20 via-neon-purple/20 to-neon-pink/20 mix-blend-overlay" />
        <div className="container relative h-full flex flex-col justify-end pb-10 sm:pb-12">
          <PageBack
            href="/blogs"
            label={t(dict, "footer.blogs")}
            tone="onDark"
            className="mb-3"
          />
          <Badge variant="gradient" className="w-fit mb-3">
            {t(dict, "nav.categories")}
          </Badge>
          <h1 className="font-display text-5xl md:text-7xl font-extrabold tracking-tight">
            {name}
          </h1>
          <p className="mt-3 text-lg text-foreground/80 max-w-2xl">
            {description}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <CategorySubscribeButton
              categorySlug={cat.slug}
              categoryName={name}
            />
            {cat.subcategories.map((s) => (
              <Badge key={s} variant="outline" className="bg-background/50 backdrop-blur">
                #{s.toLowerCase().replace(/\s+/g, "-")}
              </Badge>
            ))}
          </div>
        </div>
      </section>

      <div className="container py-10 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-10">
        <div className="min-w-0">
          {feed ? <CategoryLiveFeedGrid feed={feed} /> : null}

          <div className="flex items-center justify-between mb-6">
            <h2 className="flex items-center gap-2 font-display text-2xl font-bold">
              <Flame className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              <span>Trending in {name}</span>
            </h2>
            <LocaleLink href={`/blogs?category=${cat.slug}`}>
              <Button variant="outline" size="sm" className="gap-1.5">
                {t(dict, "common.viewAll")}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Button>
            </LocaleLink>
          </div>
          {blogs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {blogs.map((b, i) => (
                <BlogCard key={b.id} blog={b} index={i} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#e5d9c7] bg-card p-10 text-center shadow-sm dark:border-white/10">
              <span className="mx-auto mb-3 grid size-11 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
                <PenSquare className="size-5" />
              </span>
              <h2 className="font-display text-lg font-semibold">
                {t(dict, "common.emptySearch")}
              </h2>
              <p className="mt-2 text-muted-foreground">
                {t(dict, "common.tryDifferent")}
              </p>
              <LocaleLink href="/dashboard/create" className="inline-block mt-4">
                <Button variant="gradient" className="gap-1.5">
                  <PenSquare className="size-4" aria-hidden="true" />
                  {t(dict, "nav.write")}
                </Button>
              </LocaleLink>
            </div>
          )}

          {blogs.length > 0 ? <HubAdSense /> : null}
        </div>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-[#e5d9c7] bg-card p-5 shadow-sm dark:border-white/10">
            <h3 className="flex items-center gap-2 font-display font-semibold mb-4">
              <Users className="size-4 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              <span>Top writers</span>
            </h3>
            <TopWritersPanel writers={topWriters} />
          </div>

          <div className="space-y-2">
            <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground/70">
              Advertisement
            </p>
            <GoogleAdSense slotKey="sidebar" width={300} height={250} />
          </div>

          <div className="rounded-2xl border border-[#e5d9c7] bg-card p-5 shadow-sm dark:border-white/10">
            <h3 className="flex items-center gap-2 font-display font-semibold mb-4">
              <Tag className="size-4 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              <span>Subcategories</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {cat.subcategories.map((s) => (
                <Badge key={s} variant="secondary" className="text-xs">
                  {s}
                </Badge>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border-gradient p-5 bg-card">
            <h3 className="flex items-center gap-2 font-display font-semibold mb-2">
              <PenSquare className="size-4 text-primary" aria-hidden="true" />
              <span>Write for {cat.name}</span>
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Got an idea? Pitch it to our editors and reach the {cat.name} audience.
            </p>
            <Link href="/dashboard/create">
              <Button variant="gradient" className="w-full">
                Start writing
              </Button>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
