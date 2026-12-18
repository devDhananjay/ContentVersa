"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export const RECENT_TOOLS = "cv.recent-tools.v1";
export const FAVORITE_TOOLS = "cv.favorite-tools.v1";

export function readToolPaths(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value.filter((path): path is string => typeof path === "string" && path.startsWith("/tools/")).slice(0, 80) : [];
  } catch {
    return [];
  }
}

export function saveToolPaths(key: string, paths: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(paths));
  } catch {
    // The directory can still be used when browser storage is unavailable.
  }
}

export function RecordToolVisit() {
  const pathname = usePathname();

  useEffect(() => {
    const path = pathname?.replace(/^\/hi(?=\/)/, "").replace(/\/$/, "");
    if (!path?.startsWith("/tools/") || ["/tools/all", "/tools/text", "/tools/docverse"].includes(path)) return;
    saveToolPaths(RECENT_TOOLS, [path, ...readToolPaths(RECENT_TOOLS).filter((entry) => entry !== path)].slice(0, 8));
  }, [pathname]);

  return null;
}
