"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FINANCE_HUB_POLL_MS } from "@/lib/finance/constants";
import type { FinanceHubData } from "@/lib/finance/types";
import { FinanceDashboard } from "./finance-dashboard";

export function FinanceHubLive({ initialData, children }: { initialData: FinanceHubData | null; children?: React.ReactNode }) {
  const [data, setData] = useState(initialData);
  const [updating, setUpdating] = useState(false);
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    if (request.current || document.visibilityState !== "visible") return;
    const controller = new AbortController();
    request.current = controller;
    setUpdating(true);
    try {
      const response = await fetch("/api/finance/hub", {
        signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12_000)]),
        cache: "no-store",
      });
      if (!response.ok) throw new Error("Market snapshot unavailable");
      const next = await response.json() as FinanceHubData;
      if (controller.signal.aborted) return;
      setData((current) => !current ||
        next.updatedAt > current.updatedAt ||
        (next.updatedAt === current.updatedAt && next.stale !== current.stale) ? next : current);
      setFailed(false);
    } catch {
      if (!controller.signal.aborted) setFailed(true);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setUpdating(false);
      }
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), FINANCE_HUB_POLL_MS);
    const visible = () => { if (document.visibilityState === "visible") void refresh(); };
    window.addEventListener("online", visible);
    document.addEventListener("visibilitychange", visible);
    return () => {
      request.current?.abort();
      request.current = null;
      window.clearInterval(timer);
      window.removeEventListener("online", visible);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [refresh]);

  return <FinanceDashboard data={data} updating={updating} failed={failed} refresh={() => void refresh()}>{children}</FinanceDashboard>;
}
