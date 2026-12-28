import { ADSENSE_CLIENT_ID } from "@/lib/ads/public-config";

/**
 * Literal <script> in SSR HTML — required for AdSense site verification.
 * next/script injects via __next_s; Google's crawler expects the snippet as-is.
 *
 * Bottom Anchor is disabled via PageLevelAds + AdSenseAnchorSuppress.
 */
export function AdSenseSiteScript() {
  if (!ADSENSE_CLIENT_ID) return null;

  return (
    <script
      async
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT_ID}`}
      crossOrigin="anonymous"
    />
  );
}
