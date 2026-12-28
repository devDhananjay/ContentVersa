import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Heart, LayoutTemplate } from "lucide-react";
import { BiodataMaker } from "@/components/document-builders/biodata-maker";
import { PageBack } from "@/components/site/page-back";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import { InlineDisplayAd } from "@/components/ads/inline-display-ad";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { ToolGuideLayout } from "@/components/tools/tool-guide-layout";
import { getAdDensity } from "@/lib/ads/density";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { buildMetadata, SITE, utilityToolJsonLd } from "@/lib/seo";
import { BIODATA_PATH } from "@/lib/tools/document-builders";
import { BIODATA_TEMPLATES } from "@/lib/tools/biodata-templates";
import styles from "./shaadiverse.module.css";

const title = "Marriage Biodata Maker";
const description = `Create a marriage biodata with ${BIODATA_TEMPLATES.length} templates, a photo and A4 PDF export. Sign in free to save a private copy, edit it later and download an updated PDF.`;
export const metadata: Metadata = buildMetadata({
  title: "Free Marriage Biodata Maker | Templates & A4 PDF",
  description,
  path: BIODATA_PATH,
});

export default function ShaadiVersePage() {
  const structured = utilityToolJsonLd({ name: title, description, url: SITE.url + BIODATA_PATH, hubTitle: "All tools", hubUrl: SITE.url + "/tools/all" });
  const fullGuideAds = getAdDensity() !== "minimal";
  return (
    <div className="container max-w-6xl space-y-4 py-4 sm:space-y-6 md:py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <PageBack href="/tools/all" label="All tools" />
      <header className={styles.hero}>
        <div className={styles.inner}>
          <div className="min-w-0">
            <p className={styles.brand}><Heart className="size-4" aria-hidden="true" /> ShaadiVerse</p>
            <h1 className="mt-3 text-pretty font-display text-[clamp(1.9rem,5vw,3.1rem)] font-semibold leading-[1.06] tracking-tight">
              {title}
            </h1>
            <p className="mt-3 max-w-lg text-pretty text-sm leading-relaxed text-muted-foreground sm:text-base">
              Choose from {BIODATA_TEMPLATES.length} designs, add your details and preview an A4 biodata with your photo. Sign in free to save it and edit it later.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 sm:mt-5 sm:gap-2.5">
              <a href="#document-templates" className={`${styles.cta} group`}>
                View templates <ArrowRight className="size-4 motion-safe:transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <a href="#biodata-details" className={styles.secondary}>Edit details</a>
            </div>
          </div>
          <div className={styles.stationery} aria-hidden="true">
            <div className={styles.backSheet} />
            <div className={styles.frontSheet}>
              <div className={styles.designHeader}>
                <LayoutTemplate className={styles.designIcon} />
                <Image src="/document-builders/biodata-sample-portrait.webp" alt="" width={48} height={60} className={styles.designPhoto} />
              </div>
              <div className={styles.designLines} />
              <div className={styles.designLines} />
            </div>
          </div>
        </div>
        <div className={styles.heroFooter}>
          <ToolVisitorCount name={title} path={BIODATA_PATH} />
          <ToolWorkspaceActions path={BIODATA_PATH} />
        </div>
      </header>
      <BiodataMaker />
      <BandAd slotKey="horizontal" placement="shaadi-after-builder" />
      <ToolGuideLayout rail={fullGuideAds}>
        <section aria-labelledby="biodata-format" className="space-y-4 rounded-[1.75rem] border border-[#e5d9c7] bg-card p-5 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] sm:p-6 dark:border-white/10 dark:shadow-[0_14px_40px_-28px_rgba(0,0,0,0.75)]">
          <h2 id="biodata-format" className="flex items-center gap-2.5 font-display text-2xl font-semibold">
            <BookOpen className="size-5 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            <span>Marriage biodata format with photo</span>
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">A marriage biodata introduces you and your family to a prospective match. Begin with your name, current city, education and work. Add a few lines about yourself, a preferred contact and any family details you want to share. Birth time, Gotra, Rashi, Nakshatra and Manglik status are optional.</p>
          <h3 className="font-semibold">How to make a marriage biodata PDF</h3>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>Enter your details or select <strong>Try sample biodata</strong> to see a completed example.</li>
            <li>Add a photo if you like. Choose Royal Ganesh for a traditional border, Sapphire Deco for a geometric design or Ivory Classic for a simpler layout.</li>
            <li>Review the preview, then create a free account or sign in. Select <strong>Save biodata</strong> to keep an editable copy, or <strong>Save as PDF</strong> to download the A4 document.</li>
          </ol>
        </section>
        {fullGuideAds && <InlineDisplayAd placement="tool-guide-break" />}
        <section className="space-y-3 rounded-2xl border bg-card p-5 sm:p-6">
          <h3 className="font-semibold">How to edit a saved marriage biodata</h3>
          <p className="text-sm leading-relaxed text-muted-foreground">Return to ShaadiVerse and use the same account. Open your saved biodata to change the template, photo or details. Select <strong>Save biodata</strong> to keep your edits, then download a fresh PDF when you need it.</p>
          <p className="text-sm leading-relaxed text-muted-foreground">The PDF shows the fields you fill in. You can leave out your photo, income or horoscope details and still download it.</p>
        </section>
      </ToolGuideLayout>
      <HubAdSense className="!px-0" />
      <div className="py-3"><Link className="inline-flex items-center gap-2 text-sm font-semibold hover:underline" href="/tools/docverse/compress-image">Compress a photo <ArrowRight className="size-4" /></Link></div>
      {fullGuideAds && <BandAd compact placement="tool-mobile-after-guide" className="xl:hidden" />}
      <p className="text-sm text-muted-foreground">Before sharing a biodata outside your family, check the exported copy for any phone numbers or other personal details you prefer to keep private.</p>
      {fullGuideAds && <MultiplexAd />}
    </div>
  );
}
