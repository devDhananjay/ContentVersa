"use client";

import { useLocale } from "@/components/i18n/use-dictionary";
import { withLocalePrefix } from "@/lib/i18n/config";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { ToolRelatedLinks } from "./tool-related-links";

export function RelatedToolsNav({
  hubTitle,
  hubPath,
  items,
}: {
  hubTitle: string;
  hubPath: string;
  items: Array<{ slug: string; title: string }>;
}) {
  const locale = useLocale();
  return (
    <ToolRelatedLinks
      title={locale === "hi" ? `${hubTitle} के संबंधित टूल` : `Related ${hubTitle} tools`}
      links={items.map(({ slug, title }) => ({ href: `${hubPath}/${slug}`, label: title }))}
      hrefFor={(href) => withLocalePrefix(href, locale)}
      onLinkClick={(href) => trackToolEvent("related_tool_clicked", {
        tool_slug: href.slice(hubPath.length + 1),
        module_hub: hubPath,
      })}
    />
  );
}
