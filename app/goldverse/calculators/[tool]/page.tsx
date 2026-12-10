import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { allGoldToolsMeta, GOLD_TOOLS_PATH } from "@/lib/tools/gold-tools";
import { GoldCalcClient } from "../gold-calc-client";

type Props = { params: Promise<{ tool: string }> };
const bySlug = new Map(allGoldToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
export const dynamicParams = false;
export function generateStaticParams() {
  return allGoldToolsMeta.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${GOLD_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function GoldCalcToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return (
    <VerseToolShell tool={tool} hubTitle="GoldVerse Calculators" hubPath={GOLD_TOOLS_PATH} related={allGoldToolsMeta.filter((t) => t.slug !== slug)}>
      <GoldCalcClient slug={slug} />
    </VerseToolShell>
  );
}
