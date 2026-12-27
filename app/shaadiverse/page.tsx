import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Heart } from "lucide-react";
import { BiodataMaker } from "@/components/document-builders/biodata-maker";
import { PageBack } from "@/components/site/page-back";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import { ToolEditorialAd } from "@/components/ads/tool-editorial-ad";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { buildMetadata, SITE, utilityToolJsonLd } from "@/lib/seo";
import { BIODATA_PATH } from "@/lib/tools/document-builders";

const title = "Marriage Biodata Maker";
const description = "Make a marriage biodata online with five templates, an optional photo and live preview. Add family and kundli details, then sign in free to save an A4 PDF.";
export const metadata: Metadata = buildMetadata({
  title: "Free Marriage Biodata Maker with Photo & PDF",
  description,
  path: BIODATA_PATH,
  keywords: ["marriage biodata maker", "marriage biodata format", "marriage biodata PDF", "shaadi biodata", "biodata for marriage"],
});

export default function ShaadiVersePage() {
  const structured = utilityToolJsonLd({ name: title, description, url: SITE.url + BIODATA_PATH, hubTitle: "All tools", hubUrl: SITE.url + "/tools/all" });
  return (
    <div className="container max-w-6xl space-y-6 py-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <PageBack href="/tools/all" label="All tools" />
      <ToolWorkspaceHeader title={title} description={description} category="ShaadiVerse" icon={<Heart />} path={BIODATA_PATH} visitorPath={BIODATA_PATH} />
      <BiodataMaker />
      <BandAd slotKey="horizontal" placement="shaadi-after-builder" />
      <section aria-labelledby="biodata-format" className="space-y-4 rounded-[1.75rem] border border-[#e5d9c7] bg-card p-5 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] sm:p-6 dark:border-white/10 dark:shadow-[0_14px_40px_-28px_rgba(0,0,0,0.75)]">
        <h2 id="biodata-format" className="flex items-center gap-2.5 font-display text-2xl font-semibold">
          <BookOpen className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          <span>Marriage biodata format with photo</span>
        </h2>
        <p className="text-sm leading-relaxed text-muted-foreground">A marriage biodata introduces you and your family to a prospective match. Begin with your name, current city, education and work. Add a few lines about yourself, a preferred contact and any family details you want to share. Birth time, Gotra, Rashi, Nakshatra and Manglik status are optional.</p>
        <h3 className="font-semibold">How to make a marriage biodata PDF</h3>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>Enter your details or select <strong>Try sample biodata</strong> to see a completed example.</li>
          <li>Add a photo if you like. Choose a design such as Royal Ganesh for a traditional border or Ivory Classic for a simpler layout.</li>
          <li>Review the preview, then create a free account or sign in. Select <strong>Save as PDF</strong> and save the A4 document from the print dialog.</li>
        </ol>
        <p className="text-sm leading-relaxed text-muted-foreground">The PDF shows the fields you fill in. You can leave out your photo, income or horoscope details and still download it.</p>
        <Link className="inline-flex items-center gap-2 text-sm font-semibold hover:underline" href="/tools/docverse/compress-image">Compress a photo <ArrowRight className="size-4" /></Link>
      </section>
      <HubAdSense className="!px-0" />
      <ToolEditorialAd />
    </div>
  );
}
