"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function AdminReportRefresh() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => { if (document.visibilityState === "visible") start(() => router.refresh()); }, 60000);
    return () => clearInterval(timer);
  }, [auto, router]);
  return <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
    <Button variant="outline" size="sm" disabled={pending} onClick={() => start(() => router.refresh())}>{pending ? "Refreshing…" : "Refresh report"}</Button>
    <label className="flex items-center gap-2"><input type="checkbox" checked={auto} onChange={e => setAuto(e.target.checked)} />Refresh every minute while this tab is visible</label>
    <span className="text-xs text-muted-foreground">{auto ? "Automatic refresh on" : "Snapshot loaded with this page"}</span>
  </div>;
}
