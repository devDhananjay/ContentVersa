"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Accessibility, AudioLines, Palette, RotateCcw, X } from "lucide-react";
import {
  Button,
  Heading,
  Tab,
  TabList,
  TabPanel,
  Tabs,
} from "react-aria-components";
import { useColorVision } from "@/components/a11y/color-vision-provider";
import { useScreenReader } from "@/components/a11y/screen-reader-provider";
import { useA11yAnnounce } from "@/components/a11y/a11y-announcer";
import { ColorVisionPanel } from "@/components/a11y/color-vision-panel";
import { ScreenReaderPanel } from "@/components/a11y/screen-reader-panel";
import { A11yFab } from "@/components/a11y/shared/a11y-fab";
import { cn } from "@/lib/utils";
import { useMobileModalScreen } from "@/lib/hooks/use-mobile-modal-screen";
import { A11Y_HUB_REQUEST_OPEN_EVENT } from "@/lib/a11y/constants";

export const A11Y_HUB_OPEN_EVENT = "contentverse:a11y-open";

type HubTab = "reader" | "color";

export function AccessibilityHub({ inMobileMenu = false }: { inMobileMenu?: boolean }) {
  const [open, setOpen] = useState(false);
  const focusPanelRef = useRef(false);
  const [tab, setTab] = useState<HubTab>("reader");
  const panelRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const mobileScreen = useMobileModalScreen(open);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  const { announceUi } = useA11yAnnounce();
  const { isActive: readerActive, resetAll: resetReader, stopSpeaking } = useScreenReader();
  const { isActive: colorActive, resetAll: resetColor } = useColorVision();
  const anyActive = readerActive || colorActive;
  const { settings: srSettings } = useScreenReader();
  const { settings: cvSettings } = useColorVision();

  const activeCount = [
    srSettings.highlightLandmarks,
    srSettings.enhancedFocus,
    srSettings.readableText,
    srSettings.reduceMotion,
    srSettings.readAloudOnFocus,
    srSettings.autoReadOnNavigate,
    srSettings.textScale !== 1,
    srSettings.readingGuide,
    srSettings.warmTint,
    cvSettings.mode !== "normal",
    cvSettings.highContrast,
    cvSettings.highlightLinks,
    cvSettings.enhancedSaturation,
  ].filter(Boolean).length;

  const resetEverything = () => {
    stopSpeaking();
    resetReader();
    resetColor();
    announceUi("All accessibility settings reset.");
  };

  useEffect(() => {
    if (!inMobileMenu) return;
    const onOpenRequest = () => {
      focusPanelRef.current = true;
      setOpen(true);
    };
    window.addEventListener(A11Y_HUB_REQUEST_OPEN_EVENT, onOpenRequest);
    return () => window.removeEventListener(A11Y_HUB_REQUEST_OPEN_EVENT, onOpenRequest);
  }, [inMobileMenu]);

  useEffect(() => {
    if (open && focusPanelRef.current) {
      panelRef.current?.focus({ preventScroll: true });
      focusPanelRef.current = false;
    } else if (!open) {
      focusPanelRef.current = false;
    }
  }, [open]);

  const restoreFocus = useCallback(() => {
    if (inMobileMenu && window.matchMedia("(max-width: 1279px)").matches) {
      const trigger = document.querySelector<HTMLButtonElement>("[data-site-menu-trigger]");
      if (trigger) {
        trigger.focus({ preventScroll: true });
        return;
      }
    }
    fabRef.current?.focus();
  }, [inMobileMenu]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.altKey && event.shiftKey && event.key.toLowerCase() === "a") {
        event.preventDefault();
        setOpen((value) => !value);
      } else if (event.key === "Escape" && open) {
        setOpen(false);
        restoreFocus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, restoreFocus]);

  useEffect(() => {
    if (open) {
      window.dispatchEvent(new CustomEvent(A11Y_HUB_OPEN_EVENT));
    }
  }, [open]);

  useEffect(() => {
    const onHelpChatOpen = () => setOpen(false);
    window.addEventListener("contentverse:help-chat-opened", onHelpChatOpen);
    window.addEventListener("contentverse:help-chat-open", onHelpChatOpen);
    return () => {
      window.removeEventListener("contentverse:help-chat-opened", onHelpChatOpen);
      window.removeEventListener("contentverse:help-chat-open", onHelpChatOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target) || fabRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  const toggleOpen = () => {
    setOpen((prev) => !prev);
  };

  const panel = open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Accessibility"
          tabIndex={-1}
          className={cn(
            "pointer-events-auto fixed inset-2 top-[max(0.5rem,env(safe-area-inset-top,0px))] bottom-[max(0.5rem,env(safe-area-inset-bottom,0px))] z-[90]",
            "md:inset-auto md:bottom-[4.75rem] md:right-6 md:z-[65]",
            "md:w-[27rem] md:h-[min(76dvh,36rem)]",
            "flex flex-col rounded-3xl md:rounded-2xl border-[1.5px] border-sky-300/80 dark:border-sky-400/30",
            "bg-gradient-to-b from-[#FAF7F1] via-[#F6F2E9] to-[#EFEAE0] dark:from-[#181A24] dark:via-[#14151D] dark:to-[#101118] text-foreground",
            "shadow-[0_24px_64px_-12px_rgba(24,24,32,0.24)] dark:shadow-[0_24px_64px_-12px_rgba(0,0,0,0.85)]",
            "overflow-clip outline-none",
            "cv-modal-screen"
          )}
        >
          <div className="shrink-0 flex items-start justify-between gap-3 px-4 pt-4 pb-3 border-b border-border/80 bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[hsl(var(--primary)/0.05)] to-transparent">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/15 text-primary shrink-0">
                  <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <Heading slot="title" className="text-base font-semibold leading-tight">
                  Accessibility
                </Heading>
                {activeCount > 0 && (
                  <span className="inline-flex items-center rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {activeCount} active
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Read aloud &amp; color vision — easy one-tap controls
              </p>
              <p className="text-[10px] text-muted-foreground/80 mt-1 hidden sm:block">
                Shortcut:{" "}
                <kbd className="rounded border bg-background/70 px-1 py-0.5 font-mono text-[10px]">Alt</kbd>+
                <kbd className="rounded border bg-background/70 px-1 py-0.5 font-mono text-[10px]">Shift</kbd>+
                <kbd className="rounded border bg-background/70 px-1 py-0.5 font-mono text-[10px]">A</kbd>
              </p>
            </div>
            <Button
              onPress={() => {
                setOpen(false);
                restoreFocus();
              }}
              className="shrink-0 rounded-full bg-black/[0.07] p-1.5 outline-none hover:bg-black/[0.12] focus-visible:ring-2 focus-visible:ring-ring dark:bg-white/[0.1] dark:hover:bg-white/[0.16]"
              aria-label="Close accessibility panel"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          <Tabs
            selectedKey={tab}
            onSelectionChange={(key) => setTab(key as HubTab)}
            className="flex flex-col min-h-0 flex-1"
          >
            <TabList
              aria-label="Accessibility sections"
              className="shrink-0 mx-4 mt-3 mb-1 flex gap-1.5 rounded-xl border border-border/70 bg-black/[0.05] dark:bg-white/[0.06] p-1"
            >
              <Tab
                id="reader"
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold outline-none transition-all",
                  "focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                  "text-muted-foreground hover:text-foreground hover:bg-background/60",
                  "data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm data-[selected]:border data-[selected]:border-border/70"
                )}
              >
                <AudioLines className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Read &amp; Listen</span>
              </Tab>
              <Tab
                id="color"
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-semibold outline-none transition-all",
                  "focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
                  "text-muted-foreground hover:text-foreground hover:bg-background/60",
                  "data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-sm data-[selected]:border data-[selected]:border-border/70"
                )}
              >
                <Palette className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Color Vision</span>
              </Tab>
            </TabList>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4">
              <TabPanel id="reader" className="outline-none pt-1 data-[inactive]:hidden">
                <ScreenReaderPanel />
              </TabPanel>
              <TabPanel id="color" className="outline-none pt-1 data-[inactive]:hidden">
                <ColorVisionPanel />
              </TabPanel>
            </div>

            <div className="shrink-0 border-t border-border/60 px-4 py-2.5">
              <Button
                onPress={resetEverything}
                isDisabled={!anyActive}
                className={cn(
                  "flex w-full items-center justify-center gap-2 rounded-lg border border-border/60 py-2 text-sm text-muted-foreground",
                  "outline-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring",
                  "disabled:opacity-50 disabled:pointer-events-none"
                )}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset everything{activeCount > 0 ? ` (${activeCount})` : ""}
              </Button>
            </div>
          </Tabs>
        </div>
  ) : null;

  return (
    <>
      {panel && ((mobileScreen || inMobileMenu) && mounted ? createPortal(panel, document.body) : panel)}

      <A11yFab
        ref={fabRef}
        isActive={anyActive}
        onPress={toggleOpen}
        aria-label={open ? "Close accessibility tools" : "Open accessibility tools"}
        aria-expanded={open}
        aria-keyshortcuts="Alt+Shift+A"
        className={cn("relative", inMobileMenu && "hidden xl:flex")}
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Accessibility className="h-5 w-5" aria-hidden="true" />
        )}
        {anyActive && !open && (
          <span
            className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-neon-green border-2 border-background"
            aria-hidden="true"
          />
        )}
      </A11yFab>
    </>
  );
}
