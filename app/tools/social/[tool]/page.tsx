import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { isToolActive } from "@/lib/tools/feature-flags";
import { SOCIAL_TOOLS_PATH, socialTools, socialToolsMap } from "@/lib/tools/social-tools";
import {
  CreatorSocialToolsWidget,
  UrlShortenerQrWidget,
  WhatsAppToolsWidget,
} from "@/components/social/social-tools";

type Props = { params: Promise<{ tool: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = false;

export function generateStaticParams() {
  return socialTools.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = socialToolsMap.get(slug);
  if (!tool) notFound();
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${SOCIAL_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
  });
}

export default async function SocialToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = socialToolsMap.get(slug);
  if (!tool) notFound();
  if (!(await isToolActive("social", slug))) notFound();
  return (
    <VerseToolShell
      tool={tool}
      hubTitle="SocialVerse Tools"
      hubPath={SOCIAL_TOOLS_PATH}
      related={socialTools.filter((t) => t.slug !== slug)}
    >
      {tool.kind === "whatsapp" ? (
        <WhatsAppToolsWidget />
      ) : tool.kind === "creator" ? (
        <CreatorSocialToolsWidget />
      ) : (
        <UrlShortenerQrWidget />
      )}
    </VerseToolShell>
  );
}
