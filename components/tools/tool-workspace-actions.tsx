"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bell, Bookmark } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { Button } from "@/components/ui/button";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { cn } from "@/lib/utils";
import { stripLocalePrefix } from "@/lib/i18n/config";
import { FAVORITE_TOOLS, isStandaloneToolPath, isStorableToolPath, readToolPaths, recordRecentTool, saveToolPaths } from "./tool-directory-storage";

export function ToolWorkspaceActions({ path, compact = false }: { path: string; compact?: boolean }) {
  const hi = useLocale() === "hi";
  const toolPath = stripLocalePrefix(path);
  const alertTopic = toolPath.startsWith("/goldverse") || toolPath === "/huid-verification"
    ? "gold_price_alerts"
    : toolPath === "/examverse" || toolPath.startsWith("/tools/education/") ||
        ["/jobs/tools/exam-age-eligibility", "/jobs/tools/typing-speed-test", "/tools/docverse/exam-documents"].includes(toolPath)
      ? "exam_alerts"
      : "job_alerts";
  const [storedPaths, setStoredPaths] = useState<string[] | null>(null);
  const [storageFailed, setStorageFailed] = useState(false);
  const saved = storedPaths?.includes(toolPath) ?? false;

  useEffect(() => {
    const sync = () => setStoredPaths(readToolPaths(FAVORITE_TOOLS));
    sync();
    if (isStandaloneToolPath(toolPath)) recordRecentTool(toolPath);
    window.addEventListener("cv-tool-storage", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cv-tool-storage", sync);
      window.removeEventListener("storage", sync);
    };
  }, [toolPath]);

  function toggle() {
    const paths = readToolPaths(FAVORITE_TOOLS);
    const adding = !paths.includes(toolPath);
    const next = adding ? [toolPath, ...paths].slice(0, 80) : paths.filter((entry) => entry !== toolPath);
    const persisted = saveToolPaths(FAVORITE_TOOLS, next);
    setStorageFailed(!persisted);
    if (!persisted) return;
    setStoredPaths(next);
    if (adding) {
      trackToolEvent("favorite_added", { tool_slug: toolPath });
      trackToolEvent("tool_favourited", { tool_slug: toolPath });
    }
  }

  if (!isStorableToolPath(toolPath)) return null;

  return (
    <div className={cn(
      "relative mt-5 flex flex-wrap items-center gap-2",
      compact && "max-sm:absolute max-sm:right-3 max-sm:top-3 max-sm:mt-0 max-sm:gap-1",
    )}>
      <Button type="button" size="sm" variant="outline" onClick={toggle} disabled={storedPaths === null}
          aria-pressed={saved} aria-label={hi ? "टूल सहेजें" : "Save tool"}
          className={cn("min-h-11 gap-2 rounded-full bg-card aria-pressed:bg-primary aria-pressed:text-primary-foreground", compact && "max-sm:px-2.5")}>
          <Bookmark aria-hidden="true" className={saved ? "size-4 fill-current" : "size-4"} />
          {saved ? (hi ? "सहेजा गया" : "Saved") : (hi ? "टूल सहेजें" : "Save tool")}
      </Button>
      {saved && (
        <LocaleLink href="/tools#tool-shortlists" prefetch={false}
          aria-label={hi ? "सहेजे गए टूल" : "Saved tools"}
          className={cn("inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", compact && "max-sm:w-10 max-sm:justify-center max-sm:px-0")}>
          <span className={compact ? "max-sm:sr-only" : undefined}>{hi ? "सहेजे गए टूल" : "Saved tools"}</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </LocaleLink>
      )}
      <LocaleLink href={`/tools/alerts?topic=${alertTopic}`} prefetch={false}
        aria-label={hi ? "ईमेल और ब्राउज़र अलर्ट" : "Email and browser alerts"}
        className={cn("inline-flex min-h-11 items-center gap-2 rounded-full border bg-card px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", compact && "max-sm:w-11 max-sm:justify-center max-sm:px-0")}>
        <Bell className="size-4" aria-hidden="true" />
        <span className={compact ? "max-sm:sr-only" : undefined}>{hi ? "अलर्ट" : "Alerts"}</span>
      </LocaleLink>
      {storageFailed && <p role="status" className={cn("w-full text-xs text-muted-foreground", compact && "max-sm:absolute max-sm:right-0 max-sm:top-full max-sm:w-48 max-sm:rounded-lg max-sm:border max-sm:bg-card max-sm:p-2 max-sm:shadow-md")}>{hi ? "इस ब्राउज़र में टूल सहेजा नहीं जा सका।" : "Your browser couldn’t save this tool."}</p>}
    </div>
  );
}
