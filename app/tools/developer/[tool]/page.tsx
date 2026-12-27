import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { developerTools, devToolsMap, DEV_TOOLS_PATH } from "@/lib/tools/developer-tools";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
import { DevToolClient } from "../dev-tool-client";

type Props = { params: Promise<{ tool: string }> };
export const dynamic = "force-dynamic";
export const dynamicParams = true;
export function generateStaticParams() {
  return developerTools.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = devToolsMap.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${DEV_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function DeveloperToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = devToolsMap.get(slug);
  if (!tool) notFound();
  return (
    <VerseToolShell tool={tool} hubTitle="DeveloperVerse" hubPath={DEV_TOOLS_PATH} related={developerTools.filter((t) => t.slug !== slug)}>
      <DevToolClient slug={slug} />
    </VerseToolShell>
  );
}
