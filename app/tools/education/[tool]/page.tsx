import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VerseToolShell } from "@/components/tools/verse-tool-shell";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { buildMetadata } from "@/lib/seo";
import { allEducationToolsMeta, ATTENDANCE_HI, ATTENDANCE_PATH, EDUCATION_TOOLS_PATH } from "@/lib/tools/education-tools";
import { EducationToolClient } from "../education-tool-client";
import { getRequestLocale } from "@/lib/i18n/locale-server";

type Props = { params: Promise<{ tool: string }> };
const bySlug = new Map(allEducationToolsMeta.map((t) => [t.slug, t]));

export const dynamic = "force-dynamic";
import { global3000MetaMap } from "@/lib/tools/packs/global3000/manifest";
export const dynamicParams = true;
export function generateStaticParams() {
  return allEducationToolsMeta.filter((t) => !global3000MetaMap.has(t.slug)).map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  if (slug === "attendance-calculator") {
    return buildLocaleHubMetadata({
      path: ATTENDANCE_PATH,
      titleEn: tool.title,
      titleHi: ATTENDANCE_HI.title,
      descriptionEn: tool.description,
      descriptionHi: ATTENDANCE_HI.description,
      keywords: tool.keywords,
    });
  }
  return buildMetadata({
    title: tool.title,
    description: tool.description,
    path: `${EDUCATION_TOOLS_PATH}/${tool.slug}`,
    keywords: tool.keywords,
    // Lead-form / demo enquiry — keep crawlable via hub links but out of the index.
    noIndex: tool.slug === "school-erp-enquiry",
  });
}

export default async function EducationToolPage({ params }: Props) {
  const { tool: slug } = await params;
  const tool = bySlug.get(slug);
  if (!tool) notFound();
  const attendanceLocale = slug === "attendance-calculator" ? await getRequestLocale() : null;
  return (
    <VerseToolShell
      tool={attendanceLocale === "hi" ? { ...tool, ...ATTENDANCE_HI } : tool}
      locale={attendanceLocale ?? "en"}
      hubTitle="EduVerse"
      hubPath={EDUCATION_TOOLS_PATH}
      related={allEducationToolsMeta.filter((t) => t.slug !== slug)}
    >
      <EducationToolClient slug={slug} />
      {attendanceLocale && (
        <section className="max-w-2xl space-y-2 text-sm">
          <h2 className="text-base font-semibold">
            {attendanceLocale === "hi" ? "75% उपस्थिति का उदाहरण" : "Example: recovering to 75% attendance"}
          </h2>
          <p className="text-muted-foreground">
            {attendanceLocale === "hi"
              ? "अगर आपने 100 में से 70 कक्षाएँ ली हैं, तो अगली 20 कक्षाएँ लगातार लेने पर आपकी उपस्थिति 120 में से 90, यानी 75%, होगी। अपने संस्थान से लागू न्यूनतम उपस्थिति की पुष्टि करें।"
              : "If you attended 70 out of 100 classes, attending the next 20 takes you to 90 out of 120, or 75%. Confirm the required threshold with your institution."}
          </p>
        </section>
      )}
    </VerseToolShell>
  );
}
