import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { CLOCK_TIMER_PATH, TIMED_TOOL_HINDI } from "@/lib/tools/timed-tool-seo";
import { allLifestyleToolsMeta, LIFESTYLE_TOOLS_PATH } from "@/lib/tools/lifestyle-tools";
import { LifestyleToolClient } from "../lifestyle-tool-client";

type Props = { params: Promise<{ tool: string }> };
const bySlug = new Map(allLifestyleToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
export const dynamicParams = true;
export function generateStaticParams() {
  return allLifestyleToolsMeta.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  const path = `${LIFESTYLE_TOOLS_PATH}/${tool.slug}`;
  const localized = path === CLOCK_TIMER_PATH;
  const locale = localized ? await getRequestLocale() : "en";
  const copy = locale === "hi" ? TIMED_TOOL_HINDI[CLOCK_TIMER_PATH] : tool;
  return buildMetadata({
    title: copy.title,
    description: copy.description,
    path: withLocalePrefix(path, locale),
    locale,
    alternates: localized ? buildHreflangAlternates(path) : undefined,
    keywords: tool.keywords,
  });
}

export default async function LifestyleToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  const locale = `${LIFESTYLE_TOOLS_PATH}/${tool.slug}` === CLOCK_TIMER_PATH ? await getRequestLocale() : "en";
  const localizedTool = locale === "hi"
    ? { ...tool, ...TIMED_TOOL_HINDI[CLOCK_TIMER_PATH], faqs: [...TIMED_TOOL_HINDI[CLOCK_TIMER_PATH].faqs] }
    : tool;
  return (
    <VerseToolShell tool={localizedTool} locale={locale} hubTitle="Lifestyle Utilities" hubPath={LIFESTYLE_TOOLS_PATH} related={allLifestyleToolsMeta.filter((t) => t.slug !== slug)}>
      <LifestyleToolClient slug={slug} />
    </VerseToolShell>
  );
}
