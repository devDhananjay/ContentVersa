import { isContentVerseBrandCover, NEWS_BRAND_COVER, resolveNewsDisplayCover } from "@/lib/seo/toi-cover-url";

export function getNewsSourceUrl(metaKeywords?: string | null): string | undefined {
  return metaKeywords?.match(/(?:^|,\s*)toi-src:(https?:\/\/[^,\s]+)/i)?.[1];
}

export function isNewsIllustration(cover: string): boolean {
  return cover.startsWith("/images/news/") || isContentVerseBrandCover(cover);
}

/** Use the source photograph with its publisher overlay disabled. */
export function getNewsEditorialCover({ category, title, sourceUrl, coverImage }: {
  category?: string | null;
  title?: string | null;
  sourceUrl?: string | null;
  coverImage?: string | null;
}): string {
  const cover = resolveNewsDisplayCover(coverImage);
  if (cover && !isNewsIllustration(cover) && !/overlay-toi/i.test(cover)) {
    if (cover.startsWith("/uploads/")) return cover;
    if (/^https:\/\//i.test(cover)) return cover;
    if (/^http:\/\/static\.toiimg\.com\//i.test(cover)) return cover.replace(/^http:/i, "https:");
  }
  const topic = `${category ?? ""} ${title ?? ""} ${sourceUrl ?? ""}`;
  if (/\b(education|university|college|uscis|study abroad|student visa|opt applications)\b/i.test(topic)) {
    return "/images/news/education.webp";
  }
  if (/\b(legal|bank|finance|consumer court|consumer commission|unauthorised transactions)\b/i.test(topic)) {
    return "/images/news/consumer.webp";
  }
  if (/\b(technology|tech-news|artificial intelligence|openai|gemini|pichai|ai)\b/i.test(topic)) {
    return "/images/news/technology.webp";
  }
  return NEWS_BRAND_COVER;
}

export function getNewsBriefingCover(article: {
  title: string;
  category?: string | null;
  metaKeywords?: string | null;
  coverImage?: string | null;
}): string | null {
  if (!article.metaKeywords?.toLowerCase().includes("toi-rewrite")) return null;
  return getNewsEditorialCover({ ...article, sourceUrl: getNewsSourceUrl(article.metaKeywords) });
}
