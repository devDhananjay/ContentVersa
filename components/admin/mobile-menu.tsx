"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowUpRight, ChevronRight, LayoutGrid, Shield, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isAdminNavActive, type AdminNavItem } from "@/lib/admin/nav";
import { cn } from "@/lib/utils";

const sections = [
  { title: "Overview", routes: ["", "/page-visits", "/analytics", "/notifications"] },
  { title: "Content & moderation", routes: ["/moderation", "/reels-moderation", "/blogs", "/translations", "/editorial", "/ai-articles", "/categories", "/reports"] },
  { title: "Growth & publishing", routes: ["/seo", "/meta-publishing", "/telegram-share", "/enquiries", "/monetization", "/revenue", "/profitability"] },
  { title: "Platform", routes: ["/users", "/tools-control", "/settings", "/account"] },
];

export function MobileAdminMenu({ nav }: { nav: AdminNavItem[] }) {
  const pathname = usePathname();
  const showSections = useSearchParams().get("view") === "sections";
  const rail = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const activeItem = nav.find(item => isAdminNavActive(pathname, item));
  const itemsByPath = new Map(nav.map(item => [item.href, item]));

  useEffect(() => {
    const container = rail.current;
    const selected = container?.querySelector<HTMLElement>("[aria-current='page']");
    if (!container || !selected || !container.clientWidth) return;
    const offset = selected.getBoundingClientRect().left - container.getBoundingClientRect().left;
    container.scrollLeft += offset - (container.clientWidth - selected.offsetWidth) / 2;
  }, [pathname]);

  useEffect(() => {
    if (!showSections || !window.matchMedia("(max-width: 1023px)").matches) return;
    setOpen(true);
    const url = new URL(window.location.href);
    url.searchParams.delete("view");
    window.history.replaceState(null, "", url);
  }, [showSections]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <nav aria-label="Mobile admin navigation" className="sticky top-[var(--site-header-offset,4rem)] z-30 border-b border-border/70 bg-background/95 shadow-sm backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-3 px-4 pt-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 text-white shadow-sm shadow-orange-500/30">
            <Shield aria-hidden="true" className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-base font-bold leading-tight">Admin workspace</p>
            <p className="truncate text-xs text-muted-foreground">{activeItem?.label ?? "Platform management"}</p>
          </div>
          <Dialog.Trigger className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold shadow-sm hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
            <LayoutGrid aria-hidden="true" className="size-4 text-orange-600 dark:text-orange-400" />
            Admin menu
          </Dialog.Trigger>
        </div>
        <div ref={rail} className="flex gap-2 overflow-x-auto px-4 pb-2.5 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {nav.map(item => {
            const active = activeItem?.href === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring",
                  active
                    ? "border-orange-500/25 bg-orange-500/10 text-orange-800 dark:text-orange-200"
                    : "border-border/70 bg-card text-foreground/80 hover:bg-muted"
                )}
              >
                <item.icon aria-hidden="true" className="size-4" />
                {item.label}
                {!!item.badge && <span className="rounded-full bg-orange-500/15 px-1.5 tabular-nums">{item.badge}</span>}
              </Link>
            );
          })}
        </div>
      </nav>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[100] bg-slate-950/60 backdrop-blur-sm motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 lg:hidden" />
        <Dialog.Content className="fixed inset-x-0 bottom-0 z-[101] mx-auto flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] border border-border bg-background shadow-2xl outline-none motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:slide-in-from-bottom motion-safe:duration-200 lg:hidden">
          <header className="flex shrink-0 items-center gap-3 border-b border-border/70 bg-background bg-gradient-to-br from-orange-500/10 via-background to-background px-4 py-4">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 text-white">
              <Shield aria-hidden="true" className="size-5" />
            </div>
            <div className="min-w-0 flex-1">
              <Dialog.Title className="font-display text-xl font-bold leading-tight">Admin menu</Dialog.Title>
              <Dialog.Description className="text-sm text-muted-foreground">Open a section to manage ContentVerse.</Dialog.Description>
            </div>
            <Dialog.Close aria-label="Close admin menu" className="grid size-11 shrink-0 place-items-center rounded-xl border bg-card hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
              <X aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </header>
          <nav aria-label="All admin sections" className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-background px-4 py-4">
            {sections.map(section => (
              <section key={section.title}>
                <h3 className="mb-2 text-xs font-semibold text-muted-foreground">{section.title}</h3>
                <ul className="overflow-hidden rounded-xl border border-border/80 bg-card">
                  {section.routes.map(route => {
                    const item = itemsByPath.get(`/admin${route}`);
                    if (!item) return null;
                    const active = activeItem?.href === item.href;
                    return (
                      <li key={item.href} className="border-b border-border/70 last:border-b-0">
                        <Dialog.Close asChild>
                          <Link
                            href={item.href}
                            prefetch={false}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              "flex min-h-14 items-center gap-3 px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                              active ? "bg-orange-500/10" : "hover:bg-muted/60"
                            )}
                          >
                            <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", active ? "bg-orange-500/15 text-orange-800 dark:text-orange-200" : "bg-muted text-muted-foreground")}>
                              <item.icon aria-hidden="true" className="size-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold">{item.label}</span>
                              <span className="block text-xs text-muted-foreground">{item.desc}</span>
                            </span>
                            {!!item.badge && <span className="rounded-full bg-orange-500/15 px-2 py-0.5 text-xs font-semibold tabular-nums text-orange-800 dark:text-orange-200">{item.badge}</span>}
                            <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                          </Link>
                        </Dialog.Close>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </nav>
          <footer className="shrink-0 border-t bg-background px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <Dialog.Close asChild>
              <Link href="/dashboard" prefetch={false} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border bg-card text-sm font-semibold hover:bg-muted">
                Creator dashboard <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </Dialog.Close>
          </footer>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
