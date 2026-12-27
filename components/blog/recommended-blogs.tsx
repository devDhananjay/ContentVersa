import { BookOpen } from "lucide-react";
import { BlogCard } from "@/components/blog/blog-card";
import { PremiumSuggestionHeader, premiumPanel } from "@/components/blog/premium-suggestion-panel";
import { NextUpPrompt } from "@/components/blog/next-up-prompt";
import { getPersonalizedRecommendations } from "@/lib/data/reading-history";
import { getCurrentUser } from "@/lib/auth";
import { resolveUserId } from "@/lib/auth/resolve-user-id";
import { cookies } from "next/headers";

export async function RecommendedBlogs({ slug }: { slug: string }) {
  const session = await getCurrentUser();
  const userId = session ? await resolveUserId(session) : null;
  const jar = await cookies();
  const visitorKey = jar.get("cv_reader")?.value ?? null;

  const recommended = await getPersonalizedRecommendations(slug, 4, {
    userId,
    visitorKey,
  });

  if (recommended.length === 0) return null;

  const next = recommended[0]
    ? { slug: recommended[0].slug, title: recommended[0].title }
    : null;

  return (
    <section className="mt-12 sm:mt-16" aria-label="Blogs you may like">
      <div className={premiumPanel}>
        <PremiumSuggestionHeader
          title="Blogs you may like"
          description="Based on what you've been reading — keep the streak going"
          icon={BookOpen}
          eyebrow="Continue reading"
        />
        <div className="grid grid-cols-1 gap-4 p-4 sm:p-6 md:grid-cols-3">
          {recommended.slice(0, 3).map((b, i) => (
            <BlogCard key={b.id} blog={b} index={i} variant="recommended" />
          ))}
        </div>
      </div>
      <NextUpPrompt next={next} />
    </section>
  );
}
