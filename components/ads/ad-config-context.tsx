"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import type { AdsenseConfig } from "@/lib/admin/expansion-store";
import { normalizeAdSenseClientId } from "@/lib/adsense";

const AdConfigContext = React.createContext<AdsenseConfig | null>(null);

export function AdConfigProvider({
  config,
  children,
}: {
  config: AdsenseConfig;
  children: React.ReactNode;
}) {
  return <AdConfigContext.Provider value={config}>{children}</AdConfigContext.Provider>;
}

function normPath(p: string) {
  return p.replace(/^\/hi(?=\/|$)/, "").replace(/\/+$/, "") || "/";
}

export function useAdOverride() {
  const cfg = React.useContext(AdConfigContext);
  const pathname = usePathname() || "/";
  if (!cfg) {
    return { active: false, hidden: false, clientId: undefined as string | undefined, slots: {} as Record<string, string> };
  }

  const clean = normPath(pathname);
  const excluded = cfg.excludedPaths.some((prefix) => {
    const p = normPath(prefix);
    return p !== "/" && (clean === p || clean.startsWith(`${p}/`));
  });
  const hubMatch = cfg.disabledHubs.some((hub) => {
    const h = hub.trim().toLowerCase();
    return Boolean(h) && (clean === `/tools/${h}` || clean.startsWith(`/tools/${h}/`) || clean === `/${h}` || clean.startsWith(`/${h}/`));
  });

  // Hide when path/hub is excluded, or when admin saved an explicit publisher override and turned enabled=false.
  const explicitOverrideDisabled = Boolean(cfg.publisherId.trim()) && !cfg.enabled;
  const hidden = excluded || hubMatch || explicitOverrideDisabled;

  return {
    active: true,
    hidden,
    clientId: cfg.enabled && cfg.publisherId.trim() ? normalizeAdSenseClientId(cfg.publisherId) : undefined,
    slots: {
      horizontal: cfg.horizontalSlot.trim(),
      inArticle: cfg.inArticleSlot.trim(),
      sidebar: cfg.sidebarSlot.trim(),
    },
  };
}
