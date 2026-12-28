import { normalizeAdSenseClientId } from "@/lib/adsense";

// Publisher and unit IDs are public identifiers from ContentVerse’s live ad markup.
// Environment overrides are statically inlined by Next.js. An empty override disables the unit.
export const ADSENSE_CLIENT_ID = normalizeAdSenseClientId(
  process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_ID ?? "ca-pub-6668049773525936",
);

export const ADSENSE_SLOTS = {
  sidebar: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR ?? "2732753270").trim(),
  inArticle: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_IN_ARTICLE ?? "3854263251").trim(),
  horizontal: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_HORIZONTAL ?? "1936792332").trim(),
  hub: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_HUB ?? "7835152125").trim(),
  multiplex: (process.env.NEXT_PUBLIC_ADSENSE_SLOT_MULTIPLEX ?? "4946042555").trim(),
};
