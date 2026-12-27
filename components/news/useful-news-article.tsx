import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import {
  PremiumSuggestionHeader, premiumArrow, premiumCard, premiumIcon, premiumPanel,
} from "@/components/blog/premium-suggestion-panel";
import {
  ArrowRight,
  BadgeCheck,
  CircleHelp,
  Landmark,
  ListChecks,
  MessageSquareQuote,
  Newspaper,
  Wrench,
} from "lucide-react";
import { renderMarkdown } from "@/components/blog/markdown";
import { wordCount } from "@/lib/seo/article-quality";
import { parseUsefulNewsSections } from "@/lib/seo/useful-news-format";
import { slugify } from "@/lib/utils";

function SectionBody({ content }: { content: string }) {
  if (!content.trim()) return null;
  return renderMarkdown(content, {
    as: "div",
    className: "useful-news-body prose-content",
  });
}

function NewsBody({ content, midAd }: { content: string; midAd?: ReactNode }) {
  if (!midAd) return <SectionBody content={content} />;

  const sections = content.split(/(?=^###[^\S\n])/m).map((section) => section.trim()).filter(Boolean);
  const lengths = sections.map((section) => wordCount(section.replace(/^###[^\S\n]+[^\n]+/m, "")));
  const breaks = new Set<number>();
  let remaining = lengths.reduce((total, length) => total + length, 0);
  const adLimit = remaining >= 550 ? 2 : 1;
  let sinceAd = 0;
  for (const [index, length] of lengths.entries()) {
    if (breaks.size < adLimit && sinceAd >= 90 && remaining >= 75 && length > 0) {
      breaks.add(index);
      sinceAd = 0;
    }
    sinceAd += length;
    remaining -= length;
  }

  return (
    <>
      {sections.map((section, index) => (
        <Fragment key={index}>
          {breaks.has(index) && midAd}
          <SectionBody content={section} />
        </Fragment>
      ))}
      {breaks.size === 0 && midAd}
    </>
  );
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
        className="scroll-mt-28 border-y border-border bg-muted/30 px-5 py-5 md:px-7 md:py-6"
      >
        <h2 className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          <Newspaper className="h-3.5 w-3.5" aria-hidden />
          Summary
        </h2>
        <div className="useful-news-summary">
          <SectionBody content={sections.summary} />
        </div>
      </section>

      <section
        id={slugify("What happened")}
        className="scroll-mt-28 px-1 py-4 md:py-6"
      >
        <h2 className="font-display text-2xl font-semibold tracking-[-0.01em] md:text-3xl">
          What happened
        </h2>
        <div className="mt-2">
          <NewsBody content={sections.whatHappened} midAd={midAd} />
        </div>
      </section>

      {sections.whatTheySaid && (
        <section
          id={slugify("What they said")}
          className="scroll-mt-28 border-l-2 border-primary/70 bg-muted/30 px-5 py-5 md:px-7"
        >
          <h2 className="mb-2 flex items-center gap-2 font-display text-xl font-semibold">
            <MessageSquareQuote className="h-4 w-4 text-primary" aria-hidden />
            What they said
          </h2>
          <SectionBody content={sections.whatTheySaid} />
        </section>
      )}

      {(sections.officialSource || sections.impact) && (
        <div className="grid gap-4 md:grid-cols-2">
          {sections.officialSource && (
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
          )}
          {sections.impact && (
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
          )}
        </div>
      )}

      {sections.nextSteps && (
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
      )}

      {sections.confirmed && (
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
      )}

      {sections.keyTakeaways && (
        <section
          id={slugify("Key takeaways")}
          className="scroll-mt-28 rounded-[1.5rem] border border-border/70 bg-card p-5 md:p-6"
        >
          <h2 className="mb-2 font-display text-xl font-semibold">Key takeaways</h2>
          <SectionBody content={sections.keyTakeaways} />
        </section>
      )}

      {tools.length > 0 && (
        <section
          id={slugify("Related tools")}
          className={`scroll-mt-28 ${premiumPanel}`}
        >
          <PremiumSuggestionHeader title="Related tools" icon={Wrench} />
          <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
            {tools.map((tool, index) => (
              <Link
                key={tool.href}
                href={tool.href}
                className={`${premiumCard} min-h-16 ${tools.length % 2 === 1 && index === tools.length - 1 ? "sm:col-span-2" : ""}`}
              >
                <span className={premiumIcon} aria-hidden="true">
                  <Wrench className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{tool.label}</span>
                <ArrowRight className={premiumArrow} aria-hidden />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section
        id={slugify("Sources")}
        className="scroll-mt-28 border-t border-border px-1 py-5"
      >
        <h2 className="mb-2 font-display text-xl font-semibold tracking-[-0.01em]">
          Sources
        </h2>
        <SectionBody content={sections.sources} />
      </section>
    </div>
  );
}
