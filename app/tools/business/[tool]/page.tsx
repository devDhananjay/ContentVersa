import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { allBusinessToolsMeta, BUSINESS_TOOLS_PATH } from "@/lib/tools/business-tools";
import { BusinessToolClient } from "../business-tool-client";

type Props = { params: Promise<{ tool: string }> };

const bySlug = new Map(allBusinessToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return allBusinessToolsMeta.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${BUSINESS_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function BusinessToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  const related = allBusinessToolsMeta.filter((t) => t.slug !== slug).slice(0, 8);
  return (
    <VerseToolShell
      tool={tool}
      hubTitle="BizVerse Business Tools"
      hubPath={BUSINESS_TOOLS_PATH}
      related={related}
    >
      <BusinessToolClient slug={slug} />
    </VerseToolShell>
  );
}
