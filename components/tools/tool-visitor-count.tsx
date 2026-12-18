"use client";

import * as React from "react";
import { Users } from "lucide-react";
import { cn, formatNumber } from "@/lib/utils";

const CLIENT_KEY = "cv_site_vid";
const recorded = new Set<string>();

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
  const [count, setCount] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!path || typeof window === "undefined") return;

    let clientKey: string | undefined;
    try {
      clientKey = localStorage.getItem(CLIENT_KEY) ?? undefined;
    } catch {
      clientKey = undefined;
    }

    const already = recorded.has(path);
    if (already) {
      fetch(`/api/tools/visit?path=${encodeURIComponent(path)}`, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { count?: number } | null) => {
          if (typeof data?.count === "number") setCount(data.count);
          else setCount(0);
        })
        .catch(() => setCount(0));
      return;
    }
    recorded.add(path);

    fetch("/api/tools/visit", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ toolPath: path, ...(clientKey ? { clientKey } : {}) }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { uniqueVisitors?: number; visitorKey?: string } | null) => {
        if (typeof data?.visitorKey === "string") {
          try {
            localStorage.setItem(CLIENT_KEY, data.visitorKey);
          } catch {
            /* private mode */
          }
        }
        setCount(typeof data?.uniqueVisitors === "number" ? data.uniqueVisitors : 0);
      })
      .catch(() => setCount(0));
  }, [path]);

  const display = count === null ? "…" : formatNumber(count);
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
