import { AdSlot } from "@/components/ads/ad-slot";
import { GoogleAdSense } from "@/components/ads/google-adsense";

export function ArticleAdSlot({ preview = false }: { preview?: boolean }) {
  return (
    <AdSlot variant="mrec">
      {preview ? null : <GoogleAdSense slotKey="inArticle" width={300} height={250} />}
    </AdSlot>
  );
}
