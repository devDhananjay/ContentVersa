export const RECOMMENDATION_SOURCES = ["trending-story", "trending-lane", "news-desk", "news-story", "article"] as const;
export type RecommendationSource = (typeof RECOMMENDATION_SOURCES)[number];

export const RECOMMENDATION_SOURCE_LABELS: Record<RecommendationSource, string> = {
  "trending-story": "Trending briefings",
  "trending-lane": "Trending categories",
  "news-desk": "News Desk categories",
  "news-story": "News articles",
  article: "Other articles",
};

export type RecommendationCounts = { impressions: number; clicks: number };
export type RecommendationBucket = Partial<Record<RecommendationSource, RecommendationCounts>>;
export const RECOMMENDATION_BUCKET_PREFIX = "analytics.content-recommendations.daily.";
export const RECOMMENDATION_VIEW_SLUG = "content-recommendations";
