import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowRight } from "lucide-react";
import { GovtJobCard } from "@/components/jobs/govt-job-card";
import { JobsHubCards } from "@/components/jobs/jobs-browse-shell";
import { JobsSectionHeader } from "@/components/jobs/jobs-section-header";
import { HubEditorialIntro } from "@/components/seo/hub-editorial-intro";
import { HubJsonLd } from "@/components/seo/hub-json-ld";
import { RelatedHubs } from "@/components/seo/related-hubs";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { PrivateJobCard } from "@/components/jobs/private-job-card";
import { Button } from "@/components/ui/button";
import { getGovtJobsCached } from "@/lib/jobs/data";
import { PRIVATE_JOBS } from "@/lib/jobs/private-jobs";
import { hubSeoJsonLdBlocks, JOBS_HUB_SEO } from "@/lib/seo/hub-seo";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { SHOW_THIRD_PARTY_CREDITS } from "@/lib/site/third-party-credits";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildLocaleHubMetadata({
    path: "/jobs",
    titleKey: "seo.jobsTitle",
    titleEn: "Jobs — Sarkari Naukri & Private Careers India",
    titleHi: "Jobs — Sarkari Naukri & Private Careers India",
    descriptionKey: "seo.jobsDesc",
    descriptionEn:
      "Latest sarkari naukri, government job notifications, admit card updates, vacancy alerts and private-sector openings for India — plus resume help via ContentVerse India AI.",
    descriptionHi:
      "Latest sarkari naukri, government job notifications, admit card updates, vacancy alerts and private-sector openings for India — plus resume help via ContentVerse India AI.",
    keywords: [
      "sarkari naukri",
      "government jobs India",
      "latest sarkari jobs",
      "SSC jobs",
      "railway jobs",
      "bank jobs India",
      "admit card download",
      "sarkari vacancy",
      "private jobs India",
      "fresher jobs India",
      "UPSC jobs notification",
      "ContentVerse India jobs",
    ],
    image: "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=1600",
  });
}

export default async function JobsHubPage() {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const govtPreview = await getGovtJobsCached("jobs");
  const showWarning = !govtPreview.configured || Boolean(govtPreview.error);

  return (
    <div className="space-y-10">
      <HubJsonLd blocks={hubSeoJsonLdBlocks(JOBS_HUB_SEO)} />
      <HubEditorialIntro title={t(dict, "hubs.jobsEditorialTitle")}>
        <p>{t(dict, "hubs.jobsEditorialBody")}</p>
        <p>
          For exam and board results, use our{" "}
          <Link href="/results" className="text-primary hover:underline">
            Exam Results hub
          </Link>
          .
        </p>
        <p>
          Draft a resume with{" "}
          <Link href="/ai?mode=resume" className="text-primary hover:underline">
            ContentVerse India AI
          </Link>
          , or read{" "}
          <Link href="/guides/jobs" className="text-primary hover:underline">
            job guides
          </Link>
          {" and "}
          <Link href="/jobs/tools" className="text-primary hover:underline">
            career &amp; typing tools
          </Link>
          .
        </p>
      </HubEditorialIntro>

      <HubAdSense />

      {showWarning && (
        <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/40 p-3 text-sm">
          <AlertCircle className="h-4 w-4 shrink-0 text-muted-foreground mt-0.5" />
          <p className="text-muted-foreground">
            {govtPreview.error?.includes("not subscribed") ? (
              SHOW_THIRD_PARTY_CREDITS ? (
                <>
                  Subscribe to <strong className="text-foreground">Sarkari Result</strong> on RapidAPI
                  with your <code className="rounded bg-muted px-1 text-xs">RAPIDAPI_KEY</code>.
                </>
              ) : (
                <>Government listings are updating. Check back shortly.</>
              )
            ) : govtPreview.error ? (
              SHOW_THIRD_PARTY_CREDITS || !/rapidapi|sarkari/i.test(govtPreview.error)
                ? govtPreview.error
                : "Government listings are updating. Check back shortly."
            ) : SHOW_THIRD_PARTY_CREDITS ? (
              <>
                Add <code className="rounded bg-muted px-1 text-xs">RAPIDAPI_KEY</code> to enable
                live government listings.
              </>
            ) : (
              <>Government listings are updating. Check back shortly.</>
            )}
          </p>
        </div>
      )}

      <JobsHubCards />

      <section>
        <div className="flex items-end justify-between gap-4 mb-5">
          <JobsSectionHeader
            eyebrow={t(dict, "hubs.jobsSectionSarkari")}
            title={t(dict, "hubs.jobsSectionLatest")}
            highlight={t(dict, "hubs.jobsNavGovt")}
            description={
              SHOW_THIRD_PARTY_CREDITS
                ? "Fresh notifications from Sarkari Result — tap any card for official details."
                : "Fresh government notifications — tap any card for official details."
            }
            className="mb-0"
          />
          <Button asChild variant="outline" size="sm" className="shrink-0 hidden sm:inline-flex gap-1.5">
            <Link href="/jobs/govt">
              {t(dict, "common.viewAll")}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>

        {govtPreview.listings.length > 0 ? (
          <div className="grid gap-3">
            {govtPreview.listings.slice(0, 6).map((item) => (
              <GovtJobCard key={item.link} item={item} showDate />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/60 p-8 text-center text-sm text-muted-foreground">
            {t(dict, "hubs.jobsEmptyGovt")}
          </div>
        )}

        <Button asChild variant="outline" size="sm" className="mt-4 w-full sm:hidden gap-1.5">
          <Link href="/jobs/govt">
            View all govt jobs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4 mb-5">
          <JobsSectionHeader
            eyebrow={t(dict, "hubs.jobsSectionPrivate")}
            title="Featured"
            highlight="Openings"
            description="Curated roles from Indian startups and enterprises."
            className="mb-0"
          />
          <Button asChild variant="outline" size="sm" className="shrink-0 hidden sm:inline-flex gap-1.5">
            <Link href="/jobs/private">
              View all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {PRIVATE_JOBS.slice(0, 4).map((job) => (
            <PrivateJobCard key={job.id} job={job} />
          ))}
        </div>
      </section>

      <RelatedHubs current="jobs" contained />
    </div>
  );
}
