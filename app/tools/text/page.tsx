import Link from "next/link";
import { notFound } from "next/navigation";
import { PageBack } from "@/components/site/page-back";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buildMetadata } from "@/lib/seo";
import { DOCVERSE_PATH, docverseTools } from "@/lib/tools/docverse";
import { getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { TEXTVERSE_PATH, textverseTools } from "@/lib/tools/textverse";

const description = "Count, clean, compare and convert text. Generate placeholder text and random passwords on your device.";

export const dynamic = "force-dynamic";
export const metadata = buildMetadata({ title: "TextVerse | Free Text Tools", description, path: TEXTVERSE_PATH });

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
  return (
    <div className="container max-w-5xl space-y-6 py-8 md:py-10">
      <PageBack href="/tools" label="India Tools" />
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">TextVerse</h1>
        <p className="text-muted-foreground">{description}</p>
      </header>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="TextVerse directory">
        {entries.map(({ path, title, description }) => (
          <Link key={path} href={path} className="group rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <Card className="h-full group-hover:border-primary">
              <CardHeader>
                <CardTitle className="text-lg">{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </section>
    </div>
  );
}
