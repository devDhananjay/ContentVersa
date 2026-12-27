import type { VerseToolMeta } from "./verse-types";
import { global500MediaCalc, global500MediaInteractive } from "./packs/global500";
import { global1000MediaCalc, global1000MediaInteractive } from "./packs/global1000/media";
import { global3000MetaForHub } from "./packs/global3000/hub-meta";

export const MEDIA_TOOLS_PATH = "/tools/media";
const UPDATED = "2026-12-11";

export interface MediaToolDef extends VerseToolMeta {
  kind: "subtitle-converter" | "video-thumbnail" | "global500" | "global1000" | "global3000";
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
  ...[...global500MediaCalc, ...global500MediaInteractive].map((t): MediaToolDef => ({
    ...t,
    kind: "global500",
  })),
  ...[...global1000MediaCalc, ...global1000MediaInteractive].map((t): MediaToolDef => ({
    ...t,
    kind: "global1000",
  })),
  ...global3000MetaForHub("media").map((t): MediaToolDef => ({
    ...t,
    kind: "global3000",
  })),
];

export const mediaToolsMap = new Map(mediaTools.map((t) => [t.slug, t]));
