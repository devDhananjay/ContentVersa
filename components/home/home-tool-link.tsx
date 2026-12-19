"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { stripLocalePrefix } from "@/lib/i18n/config";

export function HomeToolLink({ href, moduleHub, ...props }: Omit<ComponentProps<typeof Link>, "href" | "onClick"> & {
  href: string;
  moduleHub: string;
}) {
  return (
    <Link
      {...props}
      href={href}
      onClick={() => trackToolEvent("audience_entry_clicked", {
        tool_slug: stripLocalePrefix(href).slice(1),
        module_hub: moduleHub,
      })}
    />
  );
}
