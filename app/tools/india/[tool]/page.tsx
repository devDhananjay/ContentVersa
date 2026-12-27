import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { allIndiaToolsMeta, INDIA_TOOLS_PATH } from "@/lib/tools/india-tools";
import { IndiaToolClient } from "../india-tool-client";

type Props = { params: Promise<{ tool: string }> };
const bySlug = new Map(allIndiaToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
export const dynamicParams = true;
export function generateStaticParams() {
  return allIndiaToolsMeta.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${INDIA_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function IndiaToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return (
    <VerseToolShell
      tool={tool}
      hubTitle="IndiaVerse"
      hubPath={INDIA_TOOLS_PATH}
      related={allIndiaToolsMeta.filter((t) => t.slug !== slug)}
    >
      <IndiaToolClient slug={slug} />
    </VerseToolShell>
  );
}
