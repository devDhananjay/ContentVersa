import { AdConfigProvider } from "@/components/ads/ad-config-context";
import { DisableAutoAds } from "@/components/ads/disable-auto-ads";
import { RecordToolVisit } from "@/components/tools/tool-directory-storage";
import { DEFAULT_ADSENSE_CONFIG, readSettingJson } from "@/lib/admin/expansion-store";

export const dynamic = "force-dynamic";

export default async function GoldCalculatorsLayout({ children }: { children: React.ReactNode }) {
  const adsenseConfig = await readSettingJson("platform.adsense.config", DEFAULT_ADSENSE_CONFIG);
  return (
    <AdConfigProvider config={adsenseConfig}>
      <DisableAutoAds />
      <RecordToolVisit />
      {children}
    </AdConfigProvider>
  );
}
