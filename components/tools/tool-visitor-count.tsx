"use client";

import * as React from "react";
import { Users } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";
import { getVisitorClientKey, saveVisitorClientKey } from "@/components/site/visitor-client-key";

const visits = new Map<string, Promise<number>>();
const recorded = new Set<string>();

function recordVisit(path: string) {
  const pending = visits.get(path);
  if (pending) return pending;

  const alreadyRecorded = recorded.has(path);
  const request = alreadyRecorded
    ? fetch(`/api/tools/visit?path=${encodeURIComponent(path)}`, { cache: "no-store" })
    : fetch("/api/tools/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toolPath: path, clientKey: getVisitorClientKey() }),
      });

  const visit = request.then(async (response) => {
    if (!response.ok) throw new Error("Could not load tool visitor count");
    const data: { uniqueVisitors?: number; count?: number; visitorKey?: string } = await response.json();
    if (typeof data.visitorKey === "string") saveVisitorClientKey(data.visitorKey);
    const count = alreadyRecorded ? data.count : data.uniqueVisitors;
    if (typeof count !== "number") throw new Error("Missing tool visitor count");
    recorded.add(path);
    return count;
  }).finally(() => visits.delete(path));

  visits.set(path, visit);
  return visit;
}

/**
 * Per-tool unique visitors: shows "{Tool name} · N visitors".
 * Same laptop/mobile does not inflate the count for that tool.
 */
export function ToolVisitorCount({
  name,
  path,
  className,
  size = "sm",
}: {
  name: string;
  path: string;
  className?: string;
  size?: "sm" | "md";
}) {
  const [result, setResult] = React.useState<{ path: string; count: number | null }>();

  React.useEffect(() => {
    let active = true;
    recordVisit(path).then(
      (count) => { if (active) setResult({ path, count }); },
      () => { if (active) setResult({ path, count: null }); },
    );
    return () => { active = false; };
  }, [path]);

  const count = result?.path === path ? result.count : undefined;
  const display = count === undefined ? "…" : count === null ? "—" : formatNumber(count);
  const noun = count === 1 ? "visitor" : "visitors";

  return (
    <p
      className={cn(
        "inline-flex max-w-full items-center rounded-full border border-border/70 bg-foreground/[0.04] text-muted-foreground",
        size === "sm" ? "gap-1.5 px-3 py-1.5 text-xs" : "gap-2 px-4 py-2 text-sm",
        className,
      )}
      title={`${name} — unique visitors`}
    >
      <Users
        className={cn("shrink-0 text-foreground", size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4")}
        aria-hidden="true"
      />
      <span className="min-w-0 truncate">
        <span className="font-semibold text-foreground">{name}</span>
        <span className="mx-1.5 text-border">·</span>
        <span className="font-semibold tabular-nums text-foreground">{display}</span>{" "}
        {noun}
      </span>
    </p>
  );
}
