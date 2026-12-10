"use client";

import { ContentAuditWorkbench, MetaSerpWorkbench, RobotsSitemapWorkbench, SchemaBuilderWorkbench, UtmSlugWorkbench } from "./seo-workbenches";

export function SeoToolClient({ slug }: { slug: string }) {
  if (slug === "meta-serp-preview") return <MetaSerpWorkbench />;
  if (slug === "utm-builder") return <UtmSlugWorkbench />;
  if (slug === "robots-sitemap-generator") return <RobotsSitemapWorkbench />;
  if (slug === "schema-markup-generator") return <SchemaBuilderWorkbench />;
  if (slug === "content-seo-analyzer") return <ContentAuditWorkbench />;
  return null;
}
