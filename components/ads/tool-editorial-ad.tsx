import { AdConfigProvider } from "@/components/ads/ad-config-context";
import { BandAd } from "@/components/ads/band-ad";
import { DEFAULT_ADSENSE_CONFIG, readSettingJson } from "@/lib/admin/expansion-store";

export async function ToolEditorialAd({ slotKey }: { slotKey?: "horizontal" | "inArticle" }) {
  const config = await readSettingJson("platform.adsense.config", DEFAULT_ADSENSE_CONFIG);
  return <AdConfigProvider config={config}><BandAd slotKey={slotKey} /></AdConfigProvider>;
}
