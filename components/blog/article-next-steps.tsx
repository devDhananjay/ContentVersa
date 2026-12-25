import { ContentRecommendations } from "@/components/seo/content-recommendations";
import { getContentRecommendations, type RecommendationContext } from "@/lib/seo/content-recommendations";
import { getRecommendationOptions } from "@/lib/seo/content-recommendation-flags";

export async function ArticleNextSteps({ context, isNews }: {
  context: RecommendationContext;
  isNews: boolean;
}) {
  const { disabledPaths, fallbackLinks } = await getRecommendationOptions();
  const recommendations = getContentRecommendations(context, disabledPaths);
  return (
    <ContentRecommendations
      links={recommendations}
      fallbackLinks={fallbackLinks}
      source={isNews ? "news-story" : "article"}
      className="mt-10 rounded-3xl border bg-card p-5 md:p-6"
    />
  );
}
