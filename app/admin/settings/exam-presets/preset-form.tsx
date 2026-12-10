"use client";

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
      </div>
      <Field label={`${title} file type`}>
        <select name={`${category}-format`} aria-label={`${title} file type`} defaultValue={spec?.format ?? "image/jpeg"} className="h-10 w-full rounded-md border bg-background px-3">
          <option value="image/jpeg">JPEG</option>
          <option value="image/png">PNG</option>
          <option value="image/webp">WebP</option>
        </select>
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
