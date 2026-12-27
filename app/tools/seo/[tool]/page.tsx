import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { seoTools, seoToolsMap, SEO_TOOLS_PATH } from "@/lib/tools/seo-tools";
import { SeoToolClient } from "../seo-tool-client";

type Props = { params: Promise<{ tool: string }> };
export const dynamic = "force-dynamic";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
export const dynamicParams = true;
export function generateStaticParams() {
  return seoTools.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = seoToolsMap.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${SEO_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function SeoToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = seoToolsMap.get(slug);
  if (!tool) notFound();
  return (
    <VerseToolShell tool={tool} hubTitle="SEO Toolkit" hubPath={SEO_TOOLS_PATH} related={seoTools.filter((t) => t.slug !== slug)}>
      <SeoToolClient slug={slug} />
    </VerseToolShell>
  );
}
