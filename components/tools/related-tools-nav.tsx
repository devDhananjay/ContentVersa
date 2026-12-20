"use client";

import { LocaleLink } from "@/components/i18n/locale-link";
import { trackToolEvent } from "@/lib/analytics/tool-events";

export function RelatedToolsNav({
  hubTitle,
  hubPath,
  items,
}: {
  hubTitle: string;
  hubPath: string;
  items: Array<{ slug: string; title: string }>;
}) {
  if (!items.length) return null;
  return (
    <nav aria-label={`Related ${hubTitle} tools`} className="border-t pt-4">
      <h2 className="mb-2 text-sm font-semibold">Related {hubTitle} tools</h2>
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.slug}>
            <LocaleLink
              href={`${hubPath}/${item.slug}`} prefetch={false}
              onClick={() => trackToolEvent("related_tool_clicked", { tool_slug: item.slug, module_hub: hubPath })}
              className="inline-flex min-h-10 items-center rounded-full border px-3 py-1.5 text-xs font-medium text-primary hover:border-primary"
            >
              {item.title}
            </LocaleLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
