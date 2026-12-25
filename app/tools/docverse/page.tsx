import { BandAd } from "@/components/ads/band-ad";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Files } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageBack } from "@/components/site/page-back";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { DOCVERSE_PATH, docverseTools, existingPdfTools } from "@/lib/tools/docverse";
import { getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { TEXTVERSE_PATH } from "@/lib/tools/textverse";
import { resolveHubVisual } from "@/lib/tools/verse-icons";

const description = "Compress, resize and edit images, prepare passport photos and signatures, organize PDF pages and count words in your browser.";

export const metadata = buildMetadata({
  title: "DocVerse | Free Image, PDF and Text Tools",
  description,
  path: DOCVERSE_PATH,
  keywords: ["DocVerse", "image compression", "passport photo maker", "PDF page organizer", "word counter"],
});

export const dynamic = "force-dynamic";

export default async function DocversePage() {
  const flags = await getToolFlags();
  if (!isToolActiveInFlags(flags, "docverse")) notFound();
  const activeDocTools = Object.entries(docverseTools).filter(([slug]) => isToolActiveInFlags(flags, "docverse", slug));
  const hubJsonLd = toolHubCollectionJsonLd({
    name: "DocVerse — Image, PDF and Exam Document Tools",
    description,
    url: `${SITE.url}${DOCVERSE_PATH}`,
    items: activeDocTools.map(([slug, tool]) => ({
      name: tool.title,
      url: `${SITE.url}${DOCVERSE_PATH}/${slug}`,
    })),
  });

  return (
    <div className="container max-w-5xl space-y-8 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubJsonLd) }}
      />
      <PageBack href="/tools" label="India Tools" />
      <ToolWorkspaceHeader title="DocVerse" description={description} category="India Tools" icon={<Files />} visitorPath={DOCVERSE_PATH} />
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Document and text tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {activeDocTools.map(([slug, tool]) => {
            const visual = resolveHubVisual(`${DOCVERSE_PATH}/${slug}`);
            const CardIcon = visual.icon;
            return (
              <Link key={slug} href={`${DOCVERSE_PATH}/${slug}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <Card className="h-full transition-colors group-hover:border-primary">
                  <CardHeader className="space-y-2">
                    <div className="flex items-center gap-3">
                      <span aria-hidden="true" className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${visual.boxClass}`}>
                        <CardIcon className="h-4 w-4" />
                      </span>
                      <CardTitle className="min-w-0 flex-1 text-base leading-snug group-hover:text-primary sm:text-lg">
                        {tool.title}
                      </CardTitle>
                      <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <CardDescription>{tool.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">More PDF tools</h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {existingPdfTools.map(({ title, path }) => (
            <li key={path}><Link className="text-primary hover:underline" href={path}>{title}</Link></li>
          ))}
        </ul>
      </section>
      <section className="space-y-2 rounded-xl border bg-muted/20 p-5 text-sm text-muted-foreground">
        <h2 className="text-base font-semibold text-foreground">Format &amp; conversion limitations</h2>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>Images:</strong> JPG, PNG, WebP, SVG and BMP convert reliably in modern browsers. HEIC and TIFF decoding depends on browser/OS codec support.</li>
          <li><strong>PDFs:</strong> Merge, split, compress, organize, watermark, page numbering, visible signature placement, scan-to-PDF and selectable text extraction are supported.</li>
          <li><strong>Not offered without native server engines:</strong> Image-only PDF OCR, PDF-to-Word/Excel/PowerPoint conversion, encrypted PDF password unlocking/locking, and permanent vector-PDF redaction (use Permanent Image Redactor for rasterized documents) are intentionally omitted rather than producing unreliable or insecure output.</li>
        </ul>
      </section>
      <Link className="inline-block text-primary hover:underline" href={TEXTVERSE_PATH}>Browse all TextVerse tools</Link>
      <BandAd />
    </div>
  );
}
