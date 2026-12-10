import type { VerseToolMeta } from "./verse-types";

export const MEDIA_TOOLS_PATH = "/tools/media";
const UPDATED = "2026-12-11";

export interface MediaToolDef extends VerseToolMeta {
  kind: "subtitle-converter" | "video-thumbnail";
}

export const mediaTools: MediaToolDef[] = [
  {
    slug: "subtitle-converter",
    hub: "media",
    kind: "subtitle-converter",
    title: "Subtitle Converter (SRT ↔ WebVTT)",
    description: "Convert SubRip (.srt) subtitles to WebVTT (.vtt) and back locally in your browser with instant download.",
    keywords: ["srt to vtt", "vtt to srt", "subtitle file converter"],
    lastUpdated: UPDATED,
  },
  {
    slug: "video-thumbnail-extractor",
    hub: "media",
    kind: "video-thumbnail",
    title: "Video Frame & Thumbnail Extractor",
    description: "Open a local MP4 or WebM video in your browser, scrub to any frame and download a crisp PNG or JPG thumbnail.",
    keywords: ["video thumbnail extractor", "extract frame from video", "mp4 to png thumbnail"],
    lastUpdated: UPDATED,
    disclaimer: "Processes only your own local video files in-browser; ContentVerse does not download media from third-party platforms.",
  },
];

export const mediaToolsMap = new Map(mediaTools.map((t) => [t.slug, t]));
