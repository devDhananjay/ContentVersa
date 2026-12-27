import Link from "next/link";
import {
  ArrowRight, BookOpen, ClipboardList, Files, GraduationCap, ImageDown,
  Minimize2, PenLine, SlidersHorizontal, Sparkles, type LucideIcon,
} from "lucide-react";
import type { ToolGuideRelated } from "@/lib/tools/tool-guide-types";
import { getToolBySlug } from "@/lib/tools/registry";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import {
  PremiumSuggestionHeader,
  premiumArrow,
  premiumCard,
  premiumIcon,
  premiumPanel,
} from "@/components/blog/premium-suggestion-panel";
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
    <nav aria-label={title} className={premiumPanel}>
      <PremiumSuggestionHeader title={title} icon={Sparkles} />
      <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4">
        {links.map(({ href, label }) => (
          <li key={href} className="min-w-0">
            <Link
              href={hrefFor(href)}
              prefetch={false}
              onClick={onLinkClick ? () => onLinkClick(href) : undefined}
              className={`${premiumCard} min-h-[5.25rem]`}
            >
              <span className={premiumIcon} aria-hidden="true">
                <ToolRelatedIcon href={href} className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-foreground [overflow-wrap:anywhere]">{label}</span>
              <ArrowRight className={premiumArrow} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
