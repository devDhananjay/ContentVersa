import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import type { Metadata } from "next";
import Link from "next/link";
import { Briefcase, CalendarClock, ArrowRight, FileCheck2, ImageDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CommunityJoinCta } from "@/components/seo/community-join-cta";
import { getGovtJobsCached } from "@/lib/jobs/data";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const revalidate = 600;

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    title: "Sarkari Exam Tracker — Vacancy, Admit Card, Result & Photo Tools | ContentVerse",
    description:
      "Track Indian government job vacancies, admit cards, answer keys, and official portals (SSC, UPSC, IBPS, Railway, NTA) with free photo/signature resizer & age calculator.",
    path: "/sarkari-tracker",
    keywords: [
      "sarkari exam tracker",
      "sarkari result admit card",
      "ssc upsc ibps official links",
      "sarkari form photo resizer 20kb",
    ],
  });
}

const OFFICIAL_PORTALS = [
  { name: "SSC (Staff Selection Commission)", url: "https://ssc.gov.in/", category: "Vacancy / Admit Card / Result" },
  { name: "UPSC (Union Public Service Commission)", url: "https://upsc.gov.in/", category: "CSE / NDA / CDS / IES" },
  { name: "IBPS (Banking Exams)", url: "https://www.ibps.in/", category: "PO / Clerk / RRB" },
  { name: "Railway Recruitment Board (RRB)", url: "https://www.rrbcdg.gov.in/", category: "NTPC / Group D / ALP" },
  { name: "NTA Exams (NEET / JEE / CUET / UGC NET)", url: "https://www.nta.ac.in/", category: "Admit Card & Answer Key" },
];

export default async function SarkariTrackerPage() {
  const jobsData = await getGovtJobsCached("jobs").catch(() => null);
  const jobs = jobsData?.listings ?? [];

  return (
    <main className="container max-w-6xl space-y-6 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Sarkari Exam Tracker — Vacancies, Admit Cards, Results & Form Tools",
            url: "https://contentverse.co.in/sarkari-tracker",
            inLanguage: "en-IN",
          }),
        }}
      />
      <header className="space-y-2 border-b pb-5">
        <Badge variant="secondary" className="gap-1.5">
          <Briefcase className="h-3.5 w-3.5" />
          India Government Exam &amp; Vacancy Hub
        </Badge>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Sarkari Exam Tracker — Vacancies, Admit Cards, Results &amp; Form Tools
        </h1>
        <p className="text-sm text-muted-foreground">
          Direct official .gov.in portals, active notifications, and instant exam photo/signature &amp; age eligibility tools.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/tools/docverse/exam-documents" className="rounded-2xl border bg-card p-4 transition hover:border-primary">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <FileCheck2 className="h-4 w-4" /> Exam Document Maker
          </p>
          <p className="mt-1 text-sm font-medium">SSC, UPSC, IBPS, NEET Photo &amp; Signature Presets</p>
        </Link>
        <Link href="/tools/docverse/compress-image-20kb" className="rounded-2xl border bg-card p-4 transition hover:border-primary">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <ImageDown className="h-4 w-4" /> Compress Photo to 20 KB
          </p>
          <p className="mt-1 text-sm font-medium">Exact KB compression for govt portals</p>
        </Link>
        <Link href="/tools/docverse/resize-signature" className="rounded-2xl border bg-card p-4 transition hover:border-primary">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <FileCheck2 className="h-4 w-4" /> Signature Resizer
          </p>
          <p className="mt-1 text-sm font-medium">Clean &amp; resize signature to 10–20 KB</p>
        </Link>
        <Link href="/tools/age-calculator" className="rounded-2xl border bg-card p-4 transition hover:border-primary">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <CalendarClock className="h-4 w-4" /> Exam Age Calculator
          </p>
          <p className="mt-1 text-sm font-medium">Check exact age as on cutoff date</p>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Official Recruitment &amp; Exam Portals</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OFFICIAL_PORTALS.map((p) => (
            <a
              key={p.url}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start justify-between gap-2 rounded-xl border p-3.5 text-sm transition hover:border-primary"
            >
              <div>
                <p className="font-semibold">{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.category}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </a>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Latest Tracked Government Notifications</CardTitle>
        </CardHeader>
        <CardContent className="divide-y">
          {jobs.length > 0 ? (
            jobs.slice(0, 12).map((job) => (
              <div key={job.link || job.title} className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0 text-sm">
                <div>
                  <p className="font-semibold">{job.title}</p>
                  {job.last_date ? (
                    <p className="text-xs text-muted-foreground">Last Date: {job.last_date}</p>
                  ) : null}
                </div>
                {job.link ? (
                  <a
                    href={job.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-primary hover:underline"
                  >
                    Official Link<InlineForwardArrow />
                  </a>
                ) : null}
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              Visit <Link href="/jobs" className="text-primary underline">Jobs Hub</Link> or{" "}
              <Link href="/examverse" className="text-primary underline">ExamVerse</Link> for full exam tools and notifications.
            </p>
          )}
        </CardContent>
      </Card>

      <CommunityJoinCta />
    </main>
  );
}
