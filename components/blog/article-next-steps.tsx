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
      premium
      className="mt-10"
    />
  );
}
