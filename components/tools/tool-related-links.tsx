import Link from "next/link";
import {
  ArrowRight, BookOpen, ClipboardList, Files, GraduationCap, ImageDown,
  Minimize2, PenLine, SlidersHorizontal, type LucideIcon,
} from "lucide-react";
import type { ToolGuideRelated } from "@/lib/tools/tool-guide-types";
import { getToolBySlug } from "@/lib/tools/registry";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import { ToolIcon } from "./tool-icon";

const linkIcons: Readonly<Record<string, LucideIcon>> = {
  "/tools/docverse/compress-image": SlidersHorizontal,
  "/tools/docverse/compress-image-10kb": Minimize2,
  "/tools/docverse/compress-image-50kb": ImageDown,
  "/tools/docverse/exam-documents": ClipboardList,
  "/tools/docverse/resize-signature": PenLine,
  "/documentverse": Files,
  "/examverse": GraduationCap,
  "/guides": BookOpen,
};

export function ToolRelatedIcon({ href, className }: { href: string; className?: string }) {
  const legacySlug = /^\/tools\/([^/?#]+)$/.exec(href)?.[1];
  const tool = legacySlug && getToolBySlug(legacySlug);
  if (tool) return <ToolIcon slug={tool.slug} className={className} />;

  const Icon = linkIcons[href] ?? (href.startsWith("/guides/") ? BookOpen : resolveHubVisual(href).icon);
  return <Icon className={className} aria-hidden="true" />;
}

export function ToolRelatedLinks({
  links,
  title = "Related tools and guides",
  hrefFor = (path) => path,
  onLinkClick,
}: {
  links: readonly ToolGuideRelated[];
  title?: string;
  hrefFor?: (path: string) => string;
  onLinkClick?: (href: string) => void;
}) {
  if (!links.length) return null;

  return (
    <nav aria-label={title} className="space-y-4 rounded-3xl border border-border/80 bg-card p-4 sm:p-6">
      <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
      <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {links.map(({ href, label }) => (
          <li key={href} className="min-w-0">
            <Link
              href={hrefFor(href)}
              prefetch={false}
              onClick={onLinkClick ? () => onLinkClick(href) : undefined}
              className="group flex h-full min-h-16 items-center gap-3 rounded-2xl border border-border/80 bg-background px-3 py-2.5 transition-colors hover:border-foreground/35 hover:bg-muted/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">
                <ToolRelatedIcon href={href} className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold leading-snug [overflow-wrap:anywhere]">{label}</span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
