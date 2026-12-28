"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { stripLocalePrefix } from "@/lib/i18n/config";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import {
  LIVE_SCORE_PATH, LIVE_SCORE_PORT, LIVE_SCORE_SOCKET_PATH, liveScoreMatchPath, type LiveMatchSeed, type LiveScoreFrame,
} from "@/lib/sports/live-score-types";
import type { SportMatch } from "@/lib/sports/types";

const LiveScores = createContext<LiveScoreFrame | null>(null);

function socketEndpoint(query: URLSearchParams) {
  const url = new URL(LIVE_SCORE_SOCKET_PATH, location.origin);
  url.protocol = location.protocol === "https:" ? "wss:" : "ws:";
  if (["localhost", "127.0.0.1"].includes(location.hostname)) url.port = String(LIVE_SCORE_PORT);
  url.search = query.toString();
  return url;
}

export function LiveScoresProvider({ children }: { children: ReactNode }) {
  const path = stripLocalePrefix(usePathname() ?? "/");
  const match = liveScoreMatchPath(path);
  const enabled = !/^\/(admin|auth|dashboard)(\/|$)/.test(path);
  const [frame, setFrame] = useState<LiveScoreFrame | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const stop = new AbortController();
    const query = new URLSearchParams(match ? { match } : {});
    let socket: WebSocket | undefined;
    let reconnect: ReturnType<typeof setTimeout> | undefined;
    let polling = false;
    let backoff = 1_000;

    function apply(next: LiveScoreFrame) {
      if (!stop.signal.aborted && next?.lists && Number.isFinite(next.updatedAt)) {
        setFrame((current) => current && current.updatedAt > next.updatedAt ? current : next);
      }
    }

    async function fallback() {
      if (polling || document.hidden || socket?.readyState === WebSocket.OPEN) return;
      polling = true;
      try {
        const res = await fetch(`${LIVE_SCORE_PATH}?${query}`, { signal: stop.signal });
        if (res.ok && socket?.readyState !== WebSocket.OPEN) apply(await res.json());
      } catch {
        // Keep the last frame until the connection comes back.
      } finally {
        polling = false;
      }
    }

    function connect() {
      if (stop.signal.aborted || typeof WebSocket === "undefined") return;
      socket = new WebSocket(socketEndpoint(query));
      socket.onmessage = (event) => {
        try {
          apply(JSON.parse(event.data));
          backoff = 1_000;
        } catch { /* Ignore malformed frames. */ }
      };
      socket.onclose = () => {
        if (stop.signal.aborted) return;
        void fallback();
        reconnect = setTimeout(connect, backoff);
        backoff = Math.min(backoff * 2, 20_000);
      };
      socket.onerror = () => socket?.close();
    }

    connect();
    const timer = setInterval(() => void fallback(), 10_000);
    return () => {
      stop.abort();
      clearTimeout(reconnect);
      clearInterval(timer);
      socket?.close();
    };
  }, [enabled, match]);

  return <LiveScores.Provider value={enabled ? frame : null}>{children}</LiveScores.Provider>;
}

export function useLiveScores() {
  return useContext(LiveScores);
}

export function useLiveMatches(initial: LiveMatchSeed | null) {
  const frame = useLiveScores();
  return frame && (!initial || frame.updatedAt >= initial.updatedAt) ? frame.lists.live : initial?.live ?? [];
}

export function useSyncedMatch(match: SportMatch) {
  const live = useLiveScores()?.lists;
  const href = cricketMatchHref(match);
  return (live && [...live.live, ...live.upcoming, ...live.recent].find((item) => item.href === href)) ?? match;
}
