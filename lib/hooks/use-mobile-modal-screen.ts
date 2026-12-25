"use client";

import * as React from "react";

const MOBILE_QUERY = "(max-width: 767px)";

function isMobileViewport() {
  return typeof window !== "undefined" && window.matchMedia(MOBILE_QUERY).matches;
}

/** Keep floating-button sheets pinned to the visible mobile screen, including when the keyboard opens. */
export function useMobileModalScreen(open: boolean) {
  const [mobile, setMobile] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia(MOBILE_QUERY);
    const syncMobile = () => setMobile(media.matches);
    syncMobile();
    media.addEventListener("change", syncMobile);
    return () => media.removeEventListener("change", syncMobile);
  }, []);

  React.useEffect(() => {
    if (!open || !mobile) return;

    const root = document.documentElement;
    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousHtmlOverflow = root.style.overflow;
    body.style.overflow = "hidden";
    root.style.overflow = "hidden";

    const syncViewport = () => {
      const viewport = window.visualViewport;
      const height = Math.round(viewport?.height ?? window.innerHeight);
      const width = Math.round(viewport?.width ?? window.innerWidth);
      const top = Math.round(viewport?.offsetTop ?? 0);
      const left = Math.round(viewport?.offsetLeft ?? 0);
      root.style.setProperty("--cv-vvh", `${height}px`);
      root.style.setProperty("--cv-vvw", `${width}px`);
      root.style.setProperty("--cv-vvtop", `${top}px`);
      root.style.setProperty("--cv-vvleft", `${left}px`);
    };

    syncViewport();
    window.visualViewport?.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);

    return () => {
      body.style.overflow = previousOverflow;
      root.style.overflow = previousHtmlOverflow;
      root.style.removeProperty("--cv-vvh");
      root.style.removeProperty("--cv-vvw");
      root.style.removeProperty("--cv-vvtop");
      root.style.removeProperty("--cv-vvleft");
      window.visualViewport?.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
    };
  }, [open, mobile]);

  return mobile;
}

export function shouldAutoFocusModalInput() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: fine)").matches && !isMobileViewport();
}

/** True while the on-screen keyboard is covering a mobile sheet. */
export function useMobileKeyboardOpen(active: boolean) {
  const [keyboardOpen, setKeyboardOpen] = React.useState(false);

  React.useEffect(() => {
    if (!active) {
      setKeyboardOpen(false);
      return;
    }

    const sync = () => {
      const viewport = window.visualViewport;
      const layoutHeight = window.innerHeight;
      const visibleHeight = viewport?.height ?? layoutHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      const occluded = layoutHeight - visibleHeight - offsetTop;
      const focused = document.activeElement;
      const typing =
        focused instanceof HTMLElement &&
        (focused.tagName === "INPUT" || focused.tagName === "TEXTAREA" || focused.isContentEditable);
      setKeyboardOpen(occluded > 80 || (typing && isMobileViewport()));
    };

    sync();
    window.visualViewport?.addEventListener("resize", sync);
    window.visualViewport?.addEventListener("scroll", sync);
    window.addEventListener("focusin", sync);
    window.addEventListener("focusout", sync);
    document.addEventListener("focus", sync, true);
    document.addEventListener("blur", sync, true);
    window.addEventListener("resize", sync);
    return () => {
      window.visualViewport?.removeEventListener("resize", sync);
      window.visualViewport?.removeEventListener("scroll", sync);
      window.removeEventListener("focusin", sync);
      window.removeEventListener("focusout", sync);
      document.removeEventListener("focus", sync, true);
      document.removeEventListener("blur", sync, true);
      window.removeEventListener("resize", sync);
    };
  }, [active]);

  return keyboardOpen;
}
