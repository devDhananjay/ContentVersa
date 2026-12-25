import { BandAd } from "@/components/ads/band-ad";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Type } from "lucide-react";
import { PageBack } from "@/components/site/page-back";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { DOCVERSE_PATH, docverseTools } from "@/lib/tools/docverse";
import { getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { TEXTVERSE_PATH, textverseTools } from "@/lib/tools/textverse";
import { resolveHubVisual } from "@/lib/tools/verse-icons";

const description =
  "Free Hindi & English text tools: Kruti Dev to Unicode, Hindi voice typing, application letter maker, word counter, case converter and password generator — all in your browser.";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({
  title: "TextVerse | Kruti Dev Unicode, Hindi Typing & Letter Maker",
  description,
  path: TEXTVERSE_PATH,
  keywords: [
    "Kruti Dev to Unicode",
    "कृति देव यूनिकोड",
    "Hindi typing",
    "आवेदन पत्र",
    "word counter",
    "Hindi voice typing",
  ],
});

export default async function TextVerseDirectory() {
  const flags = await getToolFlags();
  if (!isToolActiveInFlags(flags, "text")) notFound();
  const entries = [
    ...(isToolActiveInFlags(flags, "docverse", "word-counter")
      ? [{ path: `${DOCVERSE_PATH}/word-counter`, ...docverseTools["word-counter"] }]
      : []),
    ...Object.entries(textverseTools)
      .filter(([slug]) => isToolActiveInFlags(flags, "text", slug))
      .map(([slug, tool]) => ({ path: `${TEXTVERSE_PATH}/${slug}`, ...tool })),
  ];
  const hubJsonLd = toolHubCollectionJsonLd({
    name: "TextVerse — Free Word, Compare and Hindi Text Tools",
    description,
    url: `${SITE.url}${TEXTVERSE_PATH}`,
    items: entries.map((e) => ({ name: e.title, url: `${SITE.url}${e.path}` })),
  });
  return (
    <div className="container max-w-5xl space-y-6 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubJsonLd) }}
      />
      <PageBack href="/tools" label="India Tools" />
      <ToolWorkspaceHeader title="TextVerse" description={description} category="India Tools" icon={<Type />} visitorPath={TEXTVERSE_PATH} />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="TextVerse directory">
        {entries.map(({ path, title, description }) => {
          const visual = resolveHubVisual(path);
          const CardIcon = visual.icon;
          return (
            <Link key={path} href={path} className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardHeader className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${visual.boxClass}`}>
                      <CardIcon className="h-4 w-4" />
                    </span>
                    <CardTitle className="min-w-0 flex-1 text-base leading-snug group-hover:text-primary sm:text-lg">{title}</CardTitle>
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </section>
      <BandAd />
    </div>
  );
}
