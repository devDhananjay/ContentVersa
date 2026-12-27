"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import { requestToolDownload } from "@/lib/tools/download-client";
import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  ArrowRight,
  FileCheck2,
  ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/components/i18n/use-dictionary";
import { InlineAlertOptIn } from "@/components/tools/inline-alert-optin";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { withLocalePrefix } from "@/lib/i18n/config";
import { DOCVERSE_PATH } from "@/lib/tools/docverse";
import type { ExamPreset } from "@/lib/tools/exam-preset";
import { ImageTool } from "./image-tool";

function buildDeadlineIcs(preset: ExamPreset & { id: string }): string {
  const startIso = preset.desk?.deadlineIso;
  const startDate = startIso
    ? new Date(startIso)
    : new Date(`${preset.validThrough}T18:00:00+05:30`);
  const endDate = new Date(startDate.getTime() + 30 * 60 * 1000);
  const fmtUtc = (d: Date) =>
    d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const summary = `${preset.exam} (${preset.cycle}) — Application Deadline`;
  const applyTarget = preset.desk?.applyUrl ?? preset.source;
  const desc = `Official application deadline for ${preset.exam} ${preset.cycle}. Notice: ${preset.source} | Apply: ${applyTarget}`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ContentVerse India//Exam Application Desk//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${preset.id}-${preset.validThrough}@contentverse.co.in`,
    `DTSTAMP:${fmtUtc(new Date())}`,
    `DTSTART:${fmtUtc(startDate)}`,
    `DTEND:${fmtUtc(endDate)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${desc}`,
    `URL:${applyTarget}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: ${summary} tomorrow`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

export function ExamPreparation({ presets }: { presets: Array<ExamPreset & { id: string }> }) {
  const locale = useLocale();
  const isHi = locale === "hi";
  const [selected, setSelected] = useState(presets[0]?.id ?? "");
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [photoDone, setPhotoDone] = useState(false);
  const [sigDone, setSigDone] = useState(false);

  const preset = presets.find(({ id }) => id === selected) ?? presets[0];
  const analyticsSlug = preset?.desk?.slug ?? "exam-documents";

  useEffect(() => {
    trackToolEvent("tool_opened", {
      tool_slug: analyticsSlug,
      module_hub: "docverse",
    });
  }, [analyticsSlug]);

  useEffect(() => {
    if (!preset) return;
    setPhotoDone(false);
    setSigDone(false);
    try {
      const raw = localStorage.getItem(`cv_exam_check_${preset.id}`);
      setCheckedItems(raw ? (JSON.parse(raw) as Record<number, boolean>) : {});
    } catch {
      setCheckedItems({});
    }
  }, [preset]);

  function toggleChecklist(idx: number) {
    if (!preset) return;
    const next = { ...checkedItems, [idx]: !checkedItems[idx] };
    setCheckedItems(next);
    try {
      localStorage.setItem(`cv_exam_check_${preset.id}`, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  async function downloadReminder() {
    if (!preset) return;
    const ics = buildDeadlineIcs(preset);
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    if (!(await requestToolDownload(blob, `${preset.desk?.slug ?? preset.exam.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`))) return;
    trackToolEvent("calendar_reminder_downloaded", {
      tool_slug: analyticsSlug,
      module_hub: "docverse",
      format: "ics",
    });
  }

  const checklist = preset
    ? (isHi ? preset.desk?.checklistHi : preset.desk?.checklistEn) ??
      preset.desk?.checklistEn ??
      []
    : [];
  const checkedCount = checklist.filter((_, idx) => Boolean(checkedItems[idx])).length;
  const applyUrl = preset?.desk?.applyUrl ?? preset?.source;
  const requiresLivePhoto = preset?.desk?.livePhotoRequired === true;
  const ageCalcPath = withLocalePrefix("/jobs/tools/exam-age-eligibility", locale);

  return (
    <section className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-xl font-semibold">
          {isHi ? "1. अपनी परीक्षा चुनें (Exam Application Desk)" : "1. Choose your exam cycle"}
        </h2>

        {presets.length > 0 ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {presets.map((item) => {
                const active = item.id === preset?.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelected(item.id)}
                    aria-pressed={active}
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                      active
                        ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                        : "border-border bg-card hover:border-primary/40"
                    }`}
                  >
                    <p className="font-semibold">
                      {isHi && item.desk?.hindiExam ? item.desk.hindiExam : `${item.exam} · ${item.cycle}`}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {isHi
                        ? `अंतिम तिथि: ${item.desk?.deadlineLabelHi ?? item.validThrough}`
                        : `Last date: ${item.desk?.deadlineLabelEn ?? item.validThrough}`}
                    </p>
                  </button>
                );
              })}
            </div>

            <label className="block max-w-lg space-y-1.5 text-xs font-medium text-muted-foreground">
              <span>{isHi ? "या सूची से परीक्षा चुनें" : "Or select from dropdown"}</span>
              <div className="relative">
                <GlassSelect
                  aria-label="Exam cycle preset"
                  value={preset?.id ?? ""}
                  onChange={(event) => setSelected(event.target.value)}
                  className="h-10 w-full text-sm text-foreground"
                >
                  {presets.map(({ id, exam, cycle }) => (
                    <option key={id} value={id}>
                      {exam} · {cycle}
                    </option>
                  ))}
                </GlassSelect>
              </div>
            </label>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {isHi
              ? "अभी कोई सक्रिय प्रीसेट उपलब्ध नहीं है। नीचे दिए गए एडिटर में अपने आधिकारिक नोटिस के अनुसार सेटिंग्स दर्ज करें।"
              : "There are no active presets. Enter the settings from your current notice in the editors below."}
          </p>
        )}
      </div>

      {preset ? (
        <div className="space-y-6">
          <div className="space-y-4 rounded-2xl border bg-card p-5 text-sm shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">
                    {preset.desk?.noticeNumber ?? preset.cycle}
                  </Badge>
                  <Badge variant="outline" className="border-amber-500/40 text-amber-600 dark:text-amber-300">
                    <Clock className="mr-1 h-3 w-3" />
                    {isHi
                      ? preset.desk?.deadlineLabelHi ?? `अंतिम तिथि: ${preset.validThrough}`
                      : preset.desk?.deadlineLabelEn ?? `Deadline: ${preset.validThrough}`}
                  </Badge>
                </div>
                <h3 className="text-lg font-bold">
                  {isHi && preset.desk?.hindiExam
                    ? preset.desk.hindiExam
                    : `${preset.exam} · ${preset.cycle}`}
                </h3>
                <p className="text-xs text-muted-foreground">
                  {isHi ? "सत्यापित:" : "Verified"}{" "}
                  <time dateTime={preset.verifiedOn}>{preset.verifiedOn}</time>
                  {" · "}
                  {isHi ? "आवेदन अंतिम तिथि (IST):" : "Applies through"}{" "}
                  <time dateTime={preset.validThrough}>{preset.validThrough}</time>
                  {preset.desk?.examDate && (
                    <>
                      {" · "}
                      {isHi ? "परीक्षा तिथि:" : "Exam date:"}{" "}
                      <time dateTime={preset.desk.examDate}>{preset.desk.examDate}</time>
                    </>
                  )}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={downloadReminder} className="gap-1.5">
                  <CalendarPlus className="h-4 w-4" />
                  {isHi ? "कैलेंडर रिमाइंडर (.ics)" : "Add Calendar Reminder"}
                </Button>
                <Button asChild size="sm" className="gap-1.5">
                  <a
                    href={applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackToolEvent("official_apply_clicked", {
                        tool_slug: analyticsSlug,
                        module_hub: "docverse",
                      })
                    }
                  >
                    {isHi ? "आधिकारिक पोर्टल पर आवेदन करें" : "Apply on Official Portal"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </Button>
              </div>
            </div>

            {(preset.desk?.eligibilitySummaryEn || preset.desk?.eligibilitySummaryHi) && (
              <div className="rounded-xl border border-border/60 bg-muted/25 p-3.5 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {isHi ? "पात्रता एवं आयु सीमा सारांश" : "Eligibility & Age Cutoff"}
                </p>
                <p className="text-sm leading-relaxed">
                  {isHi
                    ? preset.desk.eligibilitySummaryHi ?? preset.desk.eligibilitySummaryEn
                    : preset.desk.eligibilitySummaryEn}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <Link href={ageCalcPath} className="font-medium text-primary hover:underline">
                    {isHi ? "आयु पात्रता कैलकुलेटर खोलें" : "Check exact age on Exam Age Calculator"}<InlineForwardArrow />
                  </Link>
                  <a
                    href={preset.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {isHi ? "आधिकारिक नोटिस व निर्देश देखें" : "View official notice & upload instructions"}
                  </a>
                </div>
              </div>
            )}

            {checklist.length > 0 && (
              <div className="space-y-2.5 rounded-xl border border-border/60 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    <FileCheck2 className="h-4 w-4 text-primary" />
                    {isHi ? "दस्तावेज़ चेकलिस्ट (इस डिवाइस पर सेव)" : "Document Checklist (Saved Locally)"}
                  </p>
                  <span className="text-xs font-medium text-primary">
                    {checkedCount}/{checklist.length} {isHi ? "तैयार" : "ready"}
                  </span>
                </div>
                <ul className="space-y-2">
                  {checklist.map((item, idx) => (
                    <li key={idx}>
                      <label className="flex cursor-pointer items-start gap-2.5 text-sm">
                        <input
                          type="checkbox"
                          checked={Boolean(checkedItems[idx])}
                          onChange={() => toggleChecklist(idx)}
                          className="mt-1 accent-primary"
                        />
                        <span className={checkedItems[idx] ? "line-through text-muted-foreground" : ""}>
                          {item}
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {(requiresLivePhoto || preset.desk?.livePhotoNoteEn || preset.desk?.livePhotoNoteHi) && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-muted-foreground">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <p>
                  {requiresLivePhoto
                    ? (isHi ? "आधिकारिक आवेदन पोर्टल पर लाइव फोटो लें।" : "Capture the photo live in the official application portal.")
                    : (isHi ? preset.desk?.livePhotoNoteHi ?? preset.desk?.livePhotoNoteEn : preset.desk?.livePhotoNoteEn)}{" "}
                  {isHi
                    ? "आपकी सभी फ़ाइलें केवल आपके ब्राउज़र में प्रोसेस होती हैं।"
                    : "Your images stay strictly on your device."}
                </p>
              </div>
            )}
          </div>

          {!requiresLivePhoto && <section key={`${preset.id}-photo`} aria-label="Exam photo editor" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">
                {isHi ? "2. पासपोर्ट फोटो तैयार करें" : "2. Prepare Photo"}
              </h3>
              {photoDone && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isHi ? "फोटो तैयार है" : "Photo ready"}
                </span>
              )}
            </div>
            {preset.photo.instructions && (
              <p className="text-sm text-muted-foreground">{preset.photo.instructions}</p>
            )}
            <ImageTool
              mode="resize-image"
              examSpec={preset.photo}
              analyticsSlug={`${analyticsSlug}-photo`}
              onCompleted={() => setPhotoDone(true)}
            />
          </section>}

          <section key={`${preset.id}-signature`} aria-label="Exam signature editor" className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">
                {requiresLivePhoto ? "2." : "3."} {isHi ? "हस्ताक्षर तैयार करें" : "Prepare Signature"}
              </h3>
              {sigDone && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {isHi ? "हस्ताक्षर तैयार है" : "Signature ready"}
                </span>
              )}
            </div>
            {preset.signature.instructions && (
              <p className="text-sm text-muted-foreground">{preset.signature.instructions}</p>
            )}
            <ImageTool
              mode="resize-signature"
              examSpec={preset.signature}
              analyticsSlug={`${analyticsSlug}-signature`}
              onCompleted={() => setSigDone(true)}
            />
          </section>

          <div className="rounded-xl border bg-muted/20 p-4 text-sm space-y-2">
            <p className="font-semibold">
              {requiresLivePhoto ? "3." : "4."} {isHi ? "डाउनलोड के बाद अगला कदम" : "Next steps before final upload"}
            </p>
            <ol className="list-decimal space-y-1 pl-5 text-xs text-muted-foreground">
              <li>
                {requiresLivePhoto
                  ? (isHi ? "डाउनलोड किए गए हस्ताक्षर का आकार और स्पष्टता जाँच लें।" : "Check the size and clarity of the downloaded signature.")
                  : (isHi ? "डाउनलोड की गई फोटो और हस्ताक्षर का आकार और स्पष्टता जाँच लें।" : "Check the size and clarity of the downloaded photo and signature.")}
              </li>
              <li>
                <Link href={withLocalePrefix(`${DOCVERSE_PATH}/scan-to-pdf`, locale)} className="font-medium text-primary hover:underline">
                  {isHi ? "दस्तावेज़ को PDF में स्कैन करें" : "Scan a document to PDF"}
                </Link>
                {" · "}
                <Link href={withLocalePrefix("/tools/merge-pdf", locale)} className="font-medium text-primary hover:underline">
                  {isHi ? "PDF फ़ाइलें जोड़ें" : "Merge PDF files"}
                </Link>
              </li>
              <li>
                {isHi
                  ? "आवेदन अंतिम तिथि से कम से कम 48 घंटे पहले आधिकारिक पोर्टल पर सबमिट करें।"
                  : "Submit on the official portal at least 48 hours before the deadline to avoid last-day traffic."}
              </li>
            </ol>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href={withLocalePrefix(`${DOCVERSE_PATH}/resize-image`, locale)}>
              {isHi ? "फोटो रीसाइज करें" : "Resize exam photo"}
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={withLocalePrefix(`${DOCVERSE_PATH}/resize-signature`, locale)}>
              {isHi ? "हस्ताक्षर रीसाइज करें" : "Resize exam signature"}
            </Link>
          </Button>
        </div>
      )}
      <InlineAlertOptIn
        topic="exam_alerts"
        defaultPreference={preset?.exam ?? "UPSC / SSC"}
        toolSlug={analyticsSlug}
        moduleHub="docverse"
        titleEn="Get weekly UPSC / SSC exam deadline alerts"
        titleHi="साप्ताहिक परीक्षा और आवेदन तिथि अलर्ट पाएं"
        descriptionEn="Free weekly digest with official notice links and photo/signature reminders. Basic tools stay 100% free."
        descriptionHi="आधिकारिक नोटिस लिंक और फोटो/हस्ताक्षर रिमाइंडर के साथ साप्ताहिक ईमेल पाएं। सभी बेसिक टूल हमेशा मुफ्त रहेंगे।"
      />
    </section>
  );
}
