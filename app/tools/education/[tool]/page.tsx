import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { allEducationToolsMeta, EDUCATION_TOOLS_PATH } from "@/lib/tools/education-tools";
import { EducationToolClient } from "../education-tool-client";

type Props = { params: Promise<{ tool: string }> };
const bySlug = new Map(allEducationToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
export const dynamicParams = false;
export function generateStaticParams() {
  return allEducationToolsMeta.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${EDUCATION_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
    // Lead-form / demo enquiry — keep crawlable via hub links but out of the index.
    noIndex: tool.slug === "school-erp-enquiry",
  });
}

export default async function EducationToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  return (
    <VerseToolShell
      tool={tool}
      hubTitle="EduVerse"
      hubPath={EDUCATION_TOOLS_PATH}
      related={allEducationToolsMeta.filter((t) => t.slug !== slug)}
    >
      <EducationToolClient slug={slug} />
    </VerseToolShell>
  );
}
