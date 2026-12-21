import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildMetadata } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { TYPING_TEST_PATH, TIMED_TOOL_HINDI } from "@/lib/tools/timed-tool-seo";
import { allJobToolsMeta, JOB_TOOLS_PATH } from "@/lib/tools/job-tools";
import { JobToolClient } from "../job-tool-client";

type Props = { params: Promise<{ tool: string }> };
const bySlug = new Map(allJobToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
export const dynamicParams = false;
export function generateStaticParams() {
  return allJobToolsMeta.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  const path = `${JOB_TOOLS_PATH}/${tool.slug}`;
  const localized = path === TYPING_TEST_PATH;
  const locale = localized ? await getRequestLocale() : "en";
  const copy = locale === "hi" ? TIMED_TOOL_HINDI[TYPING_TEST_PATH] : tool;
  return buildMetadata({
    title: copy.title,
    description: copy.description,
    path: withLocalePrefix(path, locale),
    locale,
    alternates: localized ? buildHreflangAlternates(path) : undefined,
    keywords: tool.keywords,
  });
}

export default async function JobToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  const locale = `${JOB_TOOLS_PATH}/${tool.slug}` === TYPING_TEST_PATH ? await getRequestLocale() : "en";
  const localizedTool = locale === "hi"
    ? { ...tool, ...TIMED_TOOL_HINDI[TYPING_TEST_PATH], faqs: [...TIMED_TOOL_HINDI[TYPING_TEST_PATH].faqs] }
    : tool;
  return (
    <VerseToolShell
      tool={localizedTool} locale={locale}
      hubTitle="JobVerse Tools"
      hubPath={JOB_TOOLS_PATH}
      related={allJobToolsMeta.filter((t) => t.slug !== slug)}
    >
      <JobToolClient slug={slug} />
    </VerseToolShell>
  );
}
