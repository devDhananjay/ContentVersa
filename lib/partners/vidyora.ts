/**
 * House / partner creatives for Vidyora jewellery.
 * These are NOT Google AdSense slots — keep them separate from BandAd/HubAdSense.
 */

export const VIDYORA_HREF = "https://vidyora.co.in";

export type VidyoraCreative = {
  id: string;
  src: string;
  alt: string;
  /** Portrait creatives look best in card / mid-rail slots */
  orientation: "portrait" | "square";
};

export const VIDYORA_CREATIVES: VidyoraCreative[] = [
  {
    id: "radiance-signature",
    src: "/partners/vidyora/radiance-signature.jpg",
    alt: "Vidyora by Vidushi — Radiance Signature jewellery",
    orientation: "portrait",
  },
  {
    id: "a-more-radiant-you",
    src: "/partners/vidyora/a-more-radiant-you.jpg",
    alt: "Vidyora — A more radiant you. Shop jewellery at vidyora.co.in",
    orientation: "portrait",
  },
  {
    id: "little-luxury",
    src: "/partners/vidyora/little-luxury.jpg",
    alt: "Vidyora — A little luxury, a lot of elegance",
    orientation: "portrait",
  },
  {
    id: "gift-shine-festive",
    src: "/partners/vidyora/gift-shine-festive.jpg",
    alt: "Vidyora — Gift shine this Christmas and New Year",
    orientation: "portrait",
  },
  {
    id: "elegance-bespoke",
    src: "/partners/vidyora/elegance-bespoke.jpg",
    alt: "Vidyora — Elegance Bespoke jewellery",
    orientation: "portrait",
  },
  {
    id: "shop-every-design",
    src: "/partners/vidyora/shop-every-design.jpg",
    alt: "Shop every Vidyora design at vidyora.co.in",
    orientation: "portrait",
  },
  {
    id: "jewellery-for-women",
    src: "/partners/vidyora/jewellery-for-women.jpg",
    alt: "Vidyora jewellery for women — everyday luxury",
    orientation: "portrait",
  },
];

/** Stable per-slot rotation so the same page slot keeps one creative for the day. */
export function pickVidyoraCreative(slotId: string, offset = 0): VidyoraCreative {
  const day = Math.floor(Date.now() / 86_400_000);
  let hash = day + offset * 17;
  for (let i = 0; i < slotId.length; i++) {
    hash = (hash * 31 + slotId.charCodeAt(i)) >>> 0;
  }
  return VIDYORA_CREATIVES[hash % VIDYORA_CREATIVES.length]!;
}
