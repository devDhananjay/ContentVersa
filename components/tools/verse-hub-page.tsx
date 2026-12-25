import { LocaleLink } from "@/components/i18n/locale-link";
import { ToolWorkspaceHeader } from "./tool-workspace-header";
import { notFound } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { BandAd } from "@/components/ads/band-ad";
import { PageBack } from "@/components/site/page-back";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getToolFlags, hubAndSlugFromPath, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import { SITE, toolHubCollectionJsonLd } from "@/lib/seo";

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

  const hubVisual = resolveHubVisual(basePath);
  const HubIcon = hubVisual.icon;
  const hubPath =
    basePath === "/tools/docverse" && /image/i.test(title)
      ? "/tools/image"
      : basePath === "/tools/docverse" && /pdf/i.test(title)
        ? "/tools/pdf"
        : basePath;
  const hubJsonLd = toolHubCollectionJsonLd({
    name: title,
    description,
    url: `${SITE.url}${hubPath}`,
    items: activeTools.map((tool) => ({
      name: tool.title,
      url: `${SITE.url}${basePath}/${tool.slug}`,
    })),
  });

  return (
    <div className="container max-w-5xl space-y-5 py-5 sm:space-y-7 sm:py-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubJsonLd) }}
      />
      <PageBack href="/tools" label="India Tools" />
      <ToolWorkspaceHeader title={title} description={description} category="India Tools" icon={<HubIcon />} visitorPath={hubPath} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {activeTools.map((tool) => {
          const itemVisual = resolveHubVisual(`${basePath}/${tool.slug}`);
          const ItemIcon = itemVisual.icon;
          return (
            <LocaleLink
              key={tool.slug}
              href={`${basePath}/${tool.slug}`}
              prefetch={false}
              className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Card className="h-full rounded-2xl transition-[border-color,box-shadow] group-hover:border-foreground/35 group-hover:shadow-md">
                <CardHeader className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${itemVisual.boxClass}`}
                    >
                      <ItemIcon className="h-4 w-4" />
                    </span>
                    <CardTitle className="min-w-0 flex-1 text-base leading-snug group-hover:text-primary sm:text-lg">
                      {tool.title}
                    </CardTitle>
                    <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                  </div>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
              </Card>
            </LocaleLink>
          );
        })}
      </div>

      {activeExtra?.length ? (
        <section className="space-y-3">
          <h2 className="inline-flex items-center gap-1.5 text-xl font-semibold">
            <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Related existing tools</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {activeExtra.map((item) => {
              const relVisual = resolveHubVisual(item.path);
              const RelIcon = relVisual.icon;
              return (
                <LocaleLink
                  key={item.path}
                  href={item.path}
                  prefetch={false}
                  className="group flex items-start gap-3 rounded-xl border p-4 transition-colors hover:border-primary"
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${relVisual.boxClass}`}
                  >
                    <RelIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-primary group-hover:underline">{item.title}</p>
                    {item.description && <p className="mt-1 text-xs text-muted-foreground">{item.description}</p>}
                  </div>
                </LocaleLink>
              );
            })}
          </div>
        </section>
      ) : null}

      <BandAd slotKey="horizontal" />
    </div>
  );
}
