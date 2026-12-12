"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { textCounts } from "@/lib/tools/text-processing";

const modes = {
  social: "Social post",
  youtube: "YouTube title",
  title: "Meta title",
  description: "Meta description",
} as const;

export function CharacterCounter() {
  const [mode, setMode] = useState<keyof typeof modes>("social");
  const [text, setText] = useState("");
  const [target, setTarget] = useState("");
  const { characters } = useMemo(() => textCounts(text), [text]);
  const remaining = mode === "youtube" ? 100 - characters : target ? Number(target) - characters : undefined;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-2 text-sm font-medium">
          <span>Content type</span>
          <GlassSelect aria-label="Content type" value={mode} onChange={(event) => setMode(event.target.value as keyof typeof modes)} className="h-10 w-full px-3">
            {Object.entries(modes).map(([key, title]) => <option key={key} value={key}>{title}</option>)}
          </GlassSelect>
        </label>
        {mode !== "youtube" && (
          <label className="block space-y-2 text-sm font-medium">
            <span>Target length (optional)</span>
            <Input type="number" min="1" max="12000" value={target} onChange={(event) => {
              const value = event.target.value;
              if (value === "" || (/^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 12000)) setTarget(value);
            }} />
          </label>
        )}
      </div>
      <label className="block space-y-2 text-sm font-medium">
        <span>{modes[mode]}</span>
        <Textarea rows={mode === "youtube" || mode === "title" ? 3 : 6} maxLength={12000} value={text} onChange={(event) => setText(event.target.value)} />
      </label>
      <p role="status" className="text-sm">
        {characters} characters {remaining != null && (remaining >= 0 ? `· ${remaining} left` : `· ${-remaining} over target`)}
      </p>
      <p className="text-sm text-muted-foreground">Counts displayed characters, including spaces. Platforms may count some characters and links differently.</p>
      <Button type="button" variant="outline" onClick={() => { setText(""); setTarget(""); }}>Reset</Button>
    </div>
  );
}
