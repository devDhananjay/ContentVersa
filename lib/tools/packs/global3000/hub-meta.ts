import type { VerseHubSlug, VerseToolMeta } from "../../verse-types";
import { getGlobal3000HubMeta } from "./manifest";

export function global3000MetaForHub(hub: VerseHubSlug): VerseToolMeta[] {
  return getGlobal3000HubMeta(hub).map((t) => ({
    slug: t.slug,
    hub: t.hub,
    title: t.title,
    description: t.description,
    keywords: t.keywords,
    processing: "browser",
    lastUpdated: "2026-12-26",
  }));
}
