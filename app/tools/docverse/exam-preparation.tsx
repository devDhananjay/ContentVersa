"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DOCVERSE_PATH } from "@/lib/tools/docverse";
import type { ExamPreset } from "@/lib/tools/exam-preset";
import { ImageTool } from "./image-tool";

export function ExamPreparation({ presets }: { presets: Array<ExamPreset & { id: string }> }) {
  const [selected, setSelected] = useState("");
  const preset = presets.find(({ id }) => id === selected);

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Prepare your exam files</h2>
      {presets.length > 0 ? (
        <label className="block max-w-lg space-y-2 text-sm font-medium">
          <span>Exam cycle preset</span>
          <select
            aria-label="Exam cycle preset"
            value={selected}
            onChange={(event) => setSelected(event.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3"
          >
            <option value="">Choose an exam cycle</option>
            {presets.map(({ id, exam, cycle }) => <option key={id} value={id}>{exam} · {cycle}</option>)}
          </select>
        </label>
      ) : (
        <p className="text-sm text-muted-foreground">There are no active presets. Enter the settings from your current notice in the editors below.</p>
      )}
      {preset ? (
        <>
          <div className="space-y-2 rounded-lg border p-4 text-sm">
            <p className="font-semibold">{preset.exam} · {preset.cycle}</p>
            <p className="text-muted-foreground">
              Verified <time dateTime={preset.verifiedOn}>{preset.verifiedOn}</time>
              {" · "}Applies through <time dateTime={preset.validThrough}>{preset.validThrough}</time> (India date)
            </p>
            <a href={preset.source} className="text-primary hover:underline">Official notice or upload instructions</a>
            <p className="text-muted-foreground">Check the notice for photo background, ink and any live photo capture requirements. Your images stay on this device.</p>
          </div>
          <section key={`${preset.id}-photo`} aria-label="Exam photo editor" className="space-y-3">
            <h3 className="text-lg font-semibold">Prepare photo</h3>
            {preset.photo.instructions && <p className="text-sm text-muted-foreground">{preset.photo.instructions}</p>}
            <ImageTool mode="resize-image" examSpec={preset.photo} />
          </section>
          <section key={`${preset.id}-signature`} aria-label="Exam signature editor" className="space-y-3">
            <h3 className="text-lg font-semibold">Prepare signature</h3>
            {preset.signature.instructions && <p className="text-sm text-muted-foreground">{preset.signature.instructions}</p>}
            <ImageTool mode="resize-signature" examSpec={preset.signature} />
          </section>
        </>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild><Link href={`${DOCVERSE_PATH}/resize-image`}>Resize exam photo</Link></Button>
          <Button variant="outline" asChild><Link href={`${DOCVERSE_PATH}/resize-signature`}>Resize exam signature</Link></Button>
        </div>
      )}
    </section>
  );
}
