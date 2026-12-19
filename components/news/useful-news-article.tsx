import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  CircleHelp,
  Landmark,
  ListChecks,
  Newspaper,
  Wrench,
} from "lucide-react";
import { renderMarkdown } from "@/components/blog/markdown";
import { parseUsefulNewsSections } from "@/lib/seo/useful-news-format";
import { slugify } from "@/lib/utils";

function SectionBody({ content }: { content: string }) {
  if (!content.trim()) return null;
  return renderMarkdown(content, {
    as: "div",
    className: "useful-news-body prose-content",
  });
}

function splitConfirmed(content: string): { confirmed: string; open: string } {
  const match = content.search(/not confirmed/i);
  if (match === -1) return { confirmed: content, open: "" };
  return {
    confirmed: content.slice(0, match).trim(),
    open: content.slice(match).trim(),
  };
}

function toolLinks(content: string): { href: string; label: string }[] {
  const links: { href: string; label: string }[] = [];
  const re = /\[([^\]]+)\]\((\/tools\/[a-z0-9-]+)\)/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(content)) !== null) {
    links.push({ label: match[1]!, href: match[2]! });
  }
  return links;
}

export function UsefulNewsArticle({
  content,
  midAd,
}: {
  content: string;
  midAd?: ReactNode;
}) {
  const sections = parseUsefulNewsSections(content);
  if (!sections) {
    return renderMarkdown(content);
  }

  const facts = splitConfirmed(sections.confirmed);
  const confirmedBody = facts.confirmed
    .replace(/^confirmed in the source report:\s*/i, "")
    .trim();
  const openBody = facts.open
    .replace(/^not confirmed here:\s*/i, "")
    .trim()
    .replace(/^./, (letter) => letter.toUpperCase());
  const tools = toolLinks(sections.relatedTools);

  return (
    <div className="space-y-5">
      <section
        id={slugify("Summary")}
        className="scroll-mt-28 overflow-hidden rounded-[1.75rem] border border-[hsl(var(--saffron)/0.28)] bg-[linear-gradient(180deg,hsl(var(--saffron)/0.10),hsl(var(--card))_42%)] p-6 shadow-[var(--v2-shadow-md)] md:p-8"
      >
        <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[hsl(var(--accent))]">
          <Newspaper className="h-3.5 w-3.5" aria-hidden />
          Summary
        </p>
        <div className="useful-news-summary">
          <SectionBody content={sections.summary} />
        </div>
      </section>

      <section
        id={slugify("What happened")}
        className="scroll-mt-28 rounded-[1.75rem] border border-border/70 bg-card px-5 py-6 shadow-[var(--v2-shadow-sm)] md:px-8 md:py-8"
      >
        <h2 className="font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">
          What happened
        </h2>
        <div className="mt-2">
          <SectionBody content={sections.whatHappened} />
        </div>
      </section>

      {midAd}

      <div className="grid gap-4 md:grid-cols-2">
        <section
          id={slugify("Official source")}
          className="scroll-mt-28 rounded-[1.5rem] border border-border/70 bg-card p-5 shadow-[var(--v2-shadow-sm)] md:p-6"
        >
          <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <Landmark className="h-3.5 w-3.5" aria-hidden />
            Official source
          </p>
          <SectionBody content={sections.officialSource} />
        </section>
        <section
          id={slugify("Impact for readers in India")}
          className="scroll-mt-28 rounded-[1.5rem] border border-border/70 bg-card p-5 shadow-[var(--v2-shadow-sm)] md:p-6"
        >
          <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <CircleHelp className="h-3.5 w-3.5" aria-hidden />
            Impact for readers in India
          </p>
          <SectionBody content={sections.impact} />
        </section>
      </div>

      <section
        id={slugify("What you can do next")}
        className="scroll-mt-28 rounded-[1.75rem] border border-primary/15 bg-primary/[0.04] p-5 md:p-7"
      >
        <h2 className="mb-3 inline-flex items-center gap-2 font-display text-2xl font-semibold tracking-[-0.01em]">
          <ListChecks className="h-5 w-5 text-primary" aria-hidden />
          What you can do next
        </h2>
        <SectionBody content={sections.nextSteps} />
      </section>

      <section
        id={slugify("Confirmed and not confirmed")}
        className="scroll-mt-28 grid gap-4 md:grid-cols-2"
      >
        <div className="rounded-[1.5rem] border border-emerald-700/15 bg-emerald-700/[0.05] p-5 md:p-6">
          <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-800 dark:text-emerald-300">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden />
            Confirmed
          </p>
          <SectionBody content={confirmedBody || facts.confirmed} />
        </div>
        <div className="rounded-[1.5rem] border border-amber-700/15 bg-amber-600/[0.06] p-5 md:p-6">
          <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-800 dark:text-amber-300">
            <CircleHelp className="h-3.5 w-3.5" aria-hidden />
            Not confirmed
          </p>
          <SectionBody
            content={
              openBody ||
              "Details the source report does not state are not confirmed here."
            }
          />
        </div>
      </section>

      <section
        id={slugify("Related tools")}
        className="scroll-mt-28 rounded-[1.5rem] border border-border/70 bg-card p-5 md:p-6"
      >
        <p className="mb-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          <Wrench className="h-3.5 w-3.5" aria-hidden />
          Related tools
        </p>
        {tools.length ? (
          <div className="flex flex-wrap gap-2">
            {tools.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background px-3.5 py-2 text-sm font-medium text-foreground shadow-[var(--v2-shadow-sm)] transition-colors hover:border-primary/40 hover:text-primary"
              >
                {tool.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            ))}
          </div>
        ) : (
          <SectionBody content={sections.relatedTools} />
        )}
      </section>

      <section
        id={slugify("Sources")}
        className="scroll-mt-28 rounded-[1.5rem] border border-dashed border-border/80 bg-muted/40 p-5 md:p-6"
      >
        <h2 className="mb-2 font-display text-xl font-semibold tracking-[-0.01em]">
          Sources
        </h2>
        <SectionBody content={sections.sources} />
      </section>
    </div>
  );
}
