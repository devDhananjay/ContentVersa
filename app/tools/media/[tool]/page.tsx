import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { isToolActive } from "@/lib/tools/feature-flags";
import { MEDIA_TOOLS_PATH, mediaTools, mediaToolsMap } from "@/lib/tools/media-tools";
import { SubtitleConverterTool, VideoThumbnailExtractorTool } from "@/components/media/media-tools";

type Props = { params: Promise<{ tool: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return mediaTools.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = mediaToolsMap.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${MEDIA_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function MediaToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = mediaToolsMap.get(slug);
  if (!tool) notFound();
  if (!(await isToolActive("media", slug))) notFound();
  return (
    <VerseToolShell
      tool={tool}
      hubTitle="MediaVerse Tools"
      hubPath={MEDIA_TOOLS_PATH}
      related={mediaTools.filter((t) => t.slug !== slug)}
    >
      {tool.kind === "subtitle-converter" ? <SubtitleConverterTool /> : <VideoThumbnailExtractorTool />}
    </VerseToolShell>
  );
}
