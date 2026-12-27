import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { isToolActive } from "@/lib/tools/feature-flags";
import { SOCIAL_TOOLS_PATH, socialTools, socialToolsMap } from "@/lib/tools/social-tools";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
import {
  CreatorSocialToolsWidget,
  UrlShortenerQrWidget,
  WhatsAppToolsWidget,
} from "@/components/social/social-tools";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import Global1000SocialRenderer from "@/components/tools/global1000/social-renderer";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

type Props = { params: Promise<{ tool: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export function generateStaticParams() {
  return socialTools.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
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
      ) : tool.kind === "shortener-qr" ? (
        <UrlShortenerQrWidget />
      ) : tool.kind === "global1000" ? (
        <Global1000SocialRenderer slug={slug} />
      ) : tool.kind === "global3000" ? (
        <RenderGlobal3000Tool slug={slug} packId={getGlobal3000Meta(slug, "social")?.packId ?? ""} />
      ) : (
        <Global500ToolRenderer slug={slug} />
      )}
    </VerseToolShell>
  );
}
