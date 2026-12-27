import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { isToolActive } from "@/lib/tools/feature-flags";
import { MEDIA_TOOLS_PATH, mediaTools, mediaToolsMap } from "@/lib/tools/media-tools";
import { SubtitleConverterTool, VideoThumbnailExtractorTool } from "@/components/media/media-tools";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import Global1000MediaRenderer from "@/components/tools/global1000/media-renderer";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

type Props = { params: Promise<{ tool: string }> };

export const dynamic = "force-dynamic";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
export const dynamicParams = true;

export function generateStaticParams() {
  return mediaTools.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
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
      {tool.kind === "subtitle-converter" ? (
        <SubtitleConverterTool />
      ) : tool.kind === "video-thumbnail" ? (
        <VideoThumbnailExtractorTool />
      ) : tool.kind === "global1000" ? (
        <Global1000MediaRenderer slug={slug} />
      ) : tool.kind === "global3000" ? (
        <RenderGlobal3000Tool slug={slug} packId={getGlobal3000Meta(slug, "media")?.packId ?? ""} />
      ) : (
        <Global500ToolRenderer slug={slug} />
      )}
    </VerseToolShell>
  );
}
