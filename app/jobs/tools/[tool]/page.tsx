import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { allJobToolsMeta, JOB_TOOLS_PATH } from "@/lib/tools/job-tools";
import { JobToolClient } from "../job-tool-client";

type Props = { params: Promise<{ tool: string }> };
const bySlug = new Map(allJobToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
export const dynamicParams = false;
export function generateStaticParams() {
  return allJobToolsMeta.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${JOB_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function JobToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return (
    <VerseToolShell
      tool={tool}
      hubTitle="JobVerse Tools"
      hubPath={JOB_TOOLS_PATH}
      related={allJobToolsMeta.filter((t) => t.slug !== slug)}
    >
      <JobToolClient slug={slug} />
    </VerseToolShell>
  );
}
