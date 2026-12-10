import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { BandAd } from "@/components/ads/band-ad";
import { PageBack } from "@/components/site/page-back";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getToolFlags, hubAndSlugFromPath, isToolActiveInFlags } from "@/lib/tools/feature-flags";

export async function VerseHubPage({
  title,
  description,
  basePath,
  tools,
  extraLinks,
}: {
  title: string;
  description: string;
  basePath: string;
  tools: Array<{ slug: string; title: string; description: string }>;
  extraLinks?: Array<{ title: string; path: string; description?: string }>;
}) {
  const flags = await getToolFlags();
  const { hub } = hubAndSlugFromPath(`${basePath}/_`);
  if (!isToolActiveInFlags(flags, hub)) {
    notFound();
  }
  const activeTools = tools.filter((t) => isToolActiveInFlags(flags, hub, t.slug));
  const activeExtra = extraLinks?.filter((e) => {
    const info = hubAndSlugFromPath(e.path);
    return isToolActiveInFlags(flags, info.hub, info.slug);
  });

  return (
    <div className="container max-w-5xl space-y-8 py-8 md:py-10">
      <PageBack href="/tools" label="India Tools" />
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        <p className="max-w-2xl text-muted-foreground">{description}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activeTools.map((tool) => (
          <Link
            key={tool.slug}
            href={`${basePath}/${tool.slug}`}
            className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Card className="h-full transition-colors group-hover:border-primary">
              <CardHeader>
                <CardTitle className="flex items-start justify-between gap-2 text-lg">
                  {tool.title}
                  <ArrowRight aria-hidden="true" className="mt-1 size-4 shrink-0 text-primary" />
                </CardTitle>
                <CardDescription>{tool.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      {activeExtra?.length ? (
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Related existing tools</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeExtra.map((item) => (
              <Link
                key={item.path}
                href={item.path}
                className="rounded-xl border p-4 transition-colors hover:border-primary"
              >
                <p className="font-medium text-primary">{item.title}</p>
                {item.description && <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <BandAd slotKey="horizontal" />
    </div>
  );
}
