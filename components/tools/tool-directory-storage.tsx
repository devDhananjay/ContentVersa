"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export const RECENT_TOOLS = "cv.recent-tools.v1";
export const FAVORITE_TOOLS = "cv.favorite-tools.v1";

const standaloneToolPaths = new Set([
  "/ai", "/goldverse", "/huid-verification", "/moneyverse", "/languageverse", "/businessverse",
  "/cyberverse", "/dailyverse", "/documentverse", "/examverse", "/gameverse", "/salaryverse",
  "/travelverse", "/yojanaverse", "/moneyverse/bank-statement-analyzer", "/moneyverse/screenshot-scan",
]);

export function isStandaloneToolPath(path: string) {
  return standaloneToolPaths.has(path);
}

export function isStorableToolPath(path: unknown): path is string {
  return typeof path === "string" && (isStandaloneToolPath(path) || /^\/(?:tools|jobs\/tools|goldverse\/calculators)\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path));
}

export function readToolPaths(key: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(value)) return [];
    const paths = value.map((path) => path === "/bhashaverse" ? "/languageverse"
      : path === "/tools/text/hindi-voice-typing" ? "/tools/text/voice-to-text" : path);
    return [...new Set(paths.filter(isStorableToolPath))].slice(0, 80);
  } catch {
    return [];
  }
}

export function saveToolPaths(key: string, paths: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(paths));
    window.dispatchEvent(new Event("cv-tool-storage"));
    return true;
  } catch {
    return false;
  }
}

export function recordRecentTool(path: string, fallback: string[] = []) {
  if (!isStorableToolPath(path)) return fallback;
  const stored = readToolPaths(RECENT_TOOLS);
  const next = [path, ...new Set([...stored, ...fallback].filter((entry) => entry !== path))].slice(0, 8);
  saveToolPaths(RECENT_TOOLS, next);
  return next;
}

export function RecordToolVisit() {
  const pathname = usePathname();

  useEffect(() => {
    const path = pathname?.replace(/^\/hi(?=\/)/, "").replace(/\/$/, "");
    if (!path || ["/tools/all", "/tools/text", "/tools/docverse", "/tools/pdf", "/tools/image"].includes(path)) return;
    if (!isStorableToolPath(path)) return;
    recordRecentTool(path);
  }, [pathname]);

  return null;
}
