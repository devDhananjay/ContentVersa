"use client";

import Link from "next/link";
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
            <Link
              href={`${hubPath}/${item.slug}`}
              onClick={() => trackToolEvent("related_tool_clicked", { tool_slug: item.slug, module_hub: hubPath })}
              className="inline-flex rounded-full border px-3 py-1.5 text-xs font-medium text-primary hover:border-primary"
            >
              {item.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
