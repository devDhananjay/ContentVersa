"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ExamImageSpec, SavedExamPreset } from "@/lib/tools/exam-preset";
import { savePreset, type PresetFormState } from "./actions";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-1.5 text-sm font-medium"><span>{label}</span>{children}</label>;
}

function ImageFields({ category, spec }: { category: "photo" | "signature"; spec?: ExamImageSpec }) {
  const title = category === "photo" ? "Photo" : "Signature";
  return (
    <fieldset className="space-y-3 rounded-lg border p-3">
      <legend className="px-1 font-medium">{title} output</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label={`${title} width (px, optional)`}>
          <Input name={`${category}-width`} type="number" min="1" max="6000" defaultValue={spec?.width} />
        </Field>
        <Field label={`${title} height (px, optional)`}>
          <Input name={`${category}-height`} type="number" min="1" max="6000" defaultValue={spec?.height} />
        </Field>
        <Field label={`${title} minimum (KB, optional)`}>
          <Input name={`${category}-min`} type="number" min="0.1" max="12288" step="0.1" defaultValue={spec?.minKb} />
        </Field>
        <Field label={`${title} maximum (KB)`}>
          <Input name={`${category}-max`} type="number" min="0.1" max="12288" step="0.1" defaultValue={spec?.maxKb} required />
        </Field>
        <Field label={`${title} DPI (optional)`}>
          <Input name={`${category}-dpi`} type="number" min="72" max="1200" defaultValue={spec?.dpi} placeholder="e.g. 300" />
        </Field>
      </div>
      <Field label={`${title} file type`}>
        <GlassSelect name={`${category}-format`} aria-label={`${title} file type`} defaultValue={spec?.format ?? "image/jpeg"} className="h-10 w-full px-3">
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </GlassSelect>
      </Field>
      <Field label={`${title} instructions (optional)`}>
        <Textarea name={`${category}-instructions`} rows={2} maxLength={500} defaultValue={spec?.instructions} />
      </Field>
    </fieldset>
  );
}

export function PresetForm({ today, preset }: { today: string; preset?: SavedExamPreset }) {
  const [busy, startTransition] = useTransition();
  const [result, setResult] = useState<PresetFormState>({ message: "" });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setResult({ message: "" });
    startTransition(async () => {
      try {
        const reply = await savePreset(data);
        setResult(reply);
        if (reply.success && !preset) form.reset();
      } catch {
        setResult({ message: "The request could not be completed. Check the connection and try again." });
      }
    });
  }

  return (
    <form className="space-y-4" onSubmit={submit}>
      {preset && <><input type="hidden" name="id" value={preset.id} /><input type="hidden" name="revision" value={preset.revision} /></>}
      <fieldset disabled={busy} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Exam name"><Input name="exam" maxLength={120} defaultValue={preset?.exam} required /></Field>
          <Field label="Exam cycle"><Input name="cycle" maxLength={80} defaultValue={preset?.cycle} required /></Field>
          <Field label="Verification date"><Input name="verifiedOn" type="date" max={today} defaultValue={preset?.verifiedOn ?? today} required /></Field>
          <Field label="Valid through (India date)"><Input name="validThrough" type="date" defaultValue={preset?.validThrough} required /></Field>
        </div>
        <Field label="Official notice URL"><Input name="source" type="url" maxLength={1500} defaultValue={preset?.source} required /></Field>
        <details className="rounded-lg border p-3 text-sm">
          <summary className="cursor-pointer font-medium">Optional Exam Desk metadata (notice number, Hindi title, deadline, apply portal, eligibility)</summary>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Field label="Notice number (optional)"><Input name="desk-noticeNumber" maxLength={80} defaultValue={preset?.desk?.noticeNumber} placeholder="e.g. Notice No. 04/2027-CDS-I" /></Field>
            <Field label="Hindi exam title (optional)"><Input name="desk-hindiExam" maxLength={140} defaultValue={preset?.desk?.hindiExam} /></Field>
            <Field label="Deadline label EN (optional)"><Input name="desk-deadlineLabelEn" maxLength={120} defaultValue={preset?.desk?.deadlineLabelEn} placeholder="22 Dec 2026, 6:00 PM IST" /></Field>
            <Field label="Deadline label HI (optional)"><Input name="desk-deadlineLabelHi" maxLength={120} defaultValue={preset?.desk?.deadlineLabelHi} /></Field>
            <Field label="Official apply portal URL (optional)"><Input name="desk-applyUrl" type="url" maxLength={1500} defaultValue={preset?.desk?.applyUrl} placeholder="https://upsconline.nic.in/" /></Field>
            <Field label="Eligibility summary EN (optional)"><Input name="desk-eligibilitySummaryEn" maxLength={500} defaultValue={preset?.desk?.eligibilitySummaryEn} /></Field>
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input name="desk-livePhotoRequired" type="checkbox" defaultChecked={preset?.desk?.livePhotoRequired} className="size-4 accent-primary" />
              Portal requires live webcam / mobile QR photo capture
            </label>
          </div>
        </details>
        <div className="grid gap-4 lg:grid-cols-2">
          <ImageFields category="photo" spec={preset?.photo} />
          <ImageFields category="signature" spec={preset?.signature} />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input name="published" type="checkbox" defaultChecked={preset?.published} className="size-4 accent-primary" />
          Publish on DocVerse
        </label>
        <Button type="submit" disabled={busy}>{busy ? "Saving…" : preset ? "Save changes" : "Create preset"}</Button>
      </fieldset>
      {result.message && <p role={result.success ? "status" : "alert"} className={result.success ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>{result.message}</p>}
    </form>
  );
}
