import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPageView } from "@/components/tools/tool-page-view";
import { isToolActive } from "@/lib/tools/feature-flags";
import { TOOL_REGISTRY, getToolBySlug, type ToolSlug } from "@/lib/tools/registry";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { getToolMetadata } from "@/lib/tools/tools-seo";
import { getHindiLegacyTool } from "@/lib/tools/hindi-legacy-tools";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return TOOL_REGISTRY.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};
  const meta = getToolMetadata(tool);
  const hindi = getHindiLegacyTool(tool.slug);
  return buildLocaleHubMetadata({
    path: meta.path,
    titleEn: meta.title,
    titleHi: hindi?.title ?? meta.title,
    descriptionEn: meta.description,
    descriptionHi: hindi?.description ?? meta.description,
    keywords: meta.keywords,
    noIndex: meta.noIndex,
    bilingualIndex: Boolean(hindi),
  });
}

export default async function ToolSlugPage({ params }: Props) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) notFound();
  if (!(await isToolActive("legacy", tool.slug))) notFound();
  return <ToolPageView slug={tool.slug as ToolSlug} />;
}
