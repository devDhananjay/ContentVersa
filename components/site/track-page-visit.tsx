"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { useSession } from "@/components/auth/use-session";

const SESSION_KEY = "cv_page_session_id";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

type Visit = {
  id: string;
  userId: string;
  sessionId: string;
  path: string;
  referrer: string | null;
  enteredAt: number;
};

function sendVisit(visit: Visit, duration?: number) {
  const { id, userId, sessionId, path, referrer } = visit;
  const body = JSON.stringify({ visitId: id, userId, sessionId, path, referrer, duration });
  fetch("/api/user/page-visit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
  }).catch(() => {});
}

function finishVisit(visit: Visit) {
  sendVisit(visit, Math.round((Date.now() - visit.enteredAt) / 1000));
}

function startVisit(path: string, userId: string, referrer: string | null): Visit {
  const visit = {
    id: crypto.randomUUID(),
    userId,
    sessionId: getSessionId(),
    path,
    referrer,
    enteredAt: Date.now(),
  };
  sendVisit(visit);
  return visit;
}

export function TrackPageVisit() {
  const pathname = usePathname();
  const { user } = useSession();
  const userId = user?.sub;
  const current = React.useRef<Visit | null>(null);

  React.useEffect(() => {
    const previous = current.current;
    if (previous?.path === pathname && previous?.userId === userId) return;
    if (previous && previous.userId === userId) finishVisit(previous);
    current.current = null;
    if (!pathname || !userId) return;

    current.current = startVisit(pathname, userId, previous ? null : document.referrer || null);
  }, [pathname, userId]);

  React.useEffect(() => {
    const onPageHide = () => {
      if (current.current) finishVisit(current.current);
    };
    const onPageShow = (event: PageTransitionEvent) => {
      const previous = current.current;
      if (event.persisted && previous) {
        current.current = startVisit(previous.path, previous.userId, null);
      }
    };
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return null;
}
