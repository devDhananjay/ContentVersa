"use client";

import dynamic from "next/dynamic";
import { ContentAuditWorkbench, MetaSerpWorkbench, RobotsSitemapWorkbench, SchemaBuilderWorkbench, UtmSlugWorkbench } from "./seo-workbenches";
import { Global500ToolRenderer } from "@/components/tools/global500-tool-renderer";
import { global1000SeoCalc, global1000SeoInteractive } from "@/lib/tools/packs/global1000/seo";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { RenderGlobal3000Tool } from "@/components/tools/global3000/render-g3000-tool";

const Global1000SeoRenderer = dynamic(
  () => import("@/components/tools/global1000/seo-renderer"),
  { ssr: false }
);
const g1000SeoSlugs = new Set([...global1000SeoCalc, ...global1000SeoInteractive].map((t) => t.slug));

export function SeoToolClient({ slug }: { slug: string }) {
  if (slug === "meta-serp-preview") return <MetaSerpWorkbench />;
  if (slug === "utm-builder") return <UtmSlugWorkbench />;
  if (slug === "robots-sitemap-generator") return <RobotsSitemapWorkbench />;
  if (slug === "schema-markup-generator") return <SchemaBuilderWorkbench />;
  if (slug === "content-seo-analyzer") return <ContentAuditWorkbench />;
  if (g1000SeoSlugs.has(slug)) return <Global1000SeoRenderer slug={slug} />;
  const g3000 = getGlobal3000Meta(slug, "seo");
  if (g3000) return <RenderGlobal3000Tool slug={slug} packId={g3000.packId} />;
  return <Global500ToolRenderer slug={slug} />;
}
