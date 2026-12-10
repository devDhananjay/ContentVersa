import { notFound } from "next/navigation";
import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { MEDIA_TOOLS_PATH, mediaTools } from "@/lib/tools/media-tools";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "MediaVerse | Subtitle Converter & Video Thumbnail Extractor",
  description: "Convert SRT and WebVTT subtitle files and extract PNG frames from local videos in your browser.",
  path: MEDIA_TOOLS_PATH,
  keywords: ["srt to vtt", "video thumbnail extractor", "media tools"],
});

export default async function MediaHubPage() {
  const flags = await getToolFlags();
  if (!isToolActiveInFlags(flags, "media")) notFound();
  const activeTools = mediaTools.filter((t) => isToolActiveInFlags(flags, "media", t.slug));
  return (
    <VerseHubPage
      title="MediaVerse — Audio, Video & Subtitle Utilities"
      description="Browser-local subtitle conversion and video frame extraction tools — zero server file uploads."
      basePath={MEDIA_TOOLS_PATH}
      tools={activeTools}
      extraLinks={[
        { title: "Resize YouTube Thumbnail", path: "/tools/docverse/resize-image", description: "Resize extracted frames to 1280×720 px" },
      ]}
    />
  );
}
