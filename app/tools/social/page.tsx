import { notFound } from "next/navigation";
import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { SOCIAL_TOOLS_PATH, socialTools } from "@/lib/tools/social-tools";

export const dynamic = "force-dynamic";

export const metadata = buildMetadata({
  title: "SocialVerse | WhatsApp Chat, URL Shortener, QR & Creator Tools",
  description: "Free WhatsApp direct chat & QR links, Instagram/YouTube bio/title/tag builders, fancy fonts, safe URL shortener and QR scanner.",
  path: SOCIAL_TOOLS_PATH,
  keywords: ["whatsapp direct chat", "instagram bio generator", "youtube tag generator", "url shortener"],
});

export default async function SocialHubPage() {
  const flags = await getToolFlags();
  if (!isToolActiveInFlags(flags, "social")) notFound();
  const activeTools = socialTools.filter((t) => isToolActiveInFlags(flags, "social", t.slug));
  return (
    <VerseHubPage
      title="SocialVerse — WhatsApp & Creator Utilities"
      description="Official wa.me WhatsApp tools, Instagram/YouTube creator text helpers, safe URL shortener and QR scanner."
      basePath={SOCIAL_TOOLS_PATH}
      tools={activeTools}
      extraLinks={[
        { title: "UTM Campaign Link Builder", path: "/tools/seo/utm-builder", description: "Build lowercase GA4 UTM links" },
        { title: "Social Character Limits", path: "/tools/text/character-limits", description: "Check YouTube/Instagram/X character budgets" },
        { title: "QR Code Generator", path: "/tools/qr-generator", description: "Generate custom PNG QR codes" },
      ]}
    />
  );
}
