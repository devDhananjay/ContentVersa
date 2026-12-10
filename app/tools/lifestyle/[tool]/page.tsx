import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { allLifestyleToolsMeta, LIFESTYLE_TOOLS_PATH } from "@/lib/tools/lifestyle-tools";
import { LifestyleToolClient } from "../lifestyle-tool-client";

type Props = { params: Promise<{ tool: string }> };
const bySlug = new Map(allLifestyleToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
export const dynamicParams = false;
export function generateStaticParams() {
  return allLifestyleToolsMeta.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${LIFESTYLE_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function LifestyleToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return (
    <VerseToolShell tool={tool} hubTitle="Lifestyle Utilities" hubPath={LIFESTYLE_TOOLS_PATH} related={allLifestyleToolsMeta.filter((t) => t.slug !== slug)}>
      <LifestyleToolClient slug={slug} />
    </VerseToolShell>
  );
}
