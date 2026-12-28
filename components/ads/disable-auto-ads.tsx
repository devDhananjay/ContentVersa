import { ADSENSE_CLIENT_ID } from "@/lib/ads/public-config";

/**
 * Turns off AdSense page-level Anchor / vignette on utility pages
 * (tools, HUID, MoneyVerse forms, auth-adjacent). Editorial pages keep
 * PageLevelAds from the root layout.
 */
export function DisableAutoAds() {
  if (!ADSENSE_CLIENT_ID) return null;

  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(window.adsbygoogle=window.adsbygoogle||[]).push({google_ad_client:${JSON.stringify(ADSENSE_CLIENT_ID)},enable_page_level_ads:false,overlays:{bottom:false}});`,
      }}
    />
  );
}
