import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoneyTopicView } from "@/components/finance/money-topic-view";
import {
  getMoneyTopic,
  MONEY_TOPIC_SLUGS,
  moneyTopicPath,
} from "@/lib/finance/money-topics";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { buildMetadata } from "@/lib/seo";
import { isNoindexFinanceTopic } from "@/lib/seo/content-redirects";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return MONEY_TOPIC_SLUGS.map((topic) => ({ topic }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string }>;
}): Promise<Metadata> {
  const { topic: slug } = await params;
  const topic = getMoneyTopic(slug);
  if (!topic) return buildMetadata({ title: "Not found", noIndex: true });

  return buildLocaleHubMetadata({
    path: moneyTopicPath(topic.slug),
    titleEn: topic.title,
    titleHi: topic.title,
    descriptionEn: topic.description,
    descriptionHi: topic.description,
    keywords: topic.keywords,
    image: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=1600",
    noIndex: isNoindexFinanceTopic(topic.slug),
    bilingualIndex: false,
  });
}

export default async function FinanceMoneyTopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic: slug } = await params;
  const topic = getMoneyTopic(slug);
  if (!topic) notFound();

  return <MoneyTopicView topic={topic} />;
}
