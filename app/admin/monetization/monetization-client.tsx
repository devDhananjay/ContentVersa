"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AdsenseConfig } from "@/lib/admin/expansion-store";
import { saveAdsenseConfigAction } from "./actions";

export function MonetizationClient({ initialConfig }: { initialConfig: AdsenseConfig }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");

  return (
    <Card>
      <CardHeader><CardTitle>Internal AdSense placement &amp; eligibility controls</CardTitle></CardHeader>
      <CardContent>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            start(async () => {
              const res = await saveAdsenseConfigAction(fd);
              setMsg(res.message);
            });
          }}
        >
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="enabled" defaultChecked={initialConfig.enabled} />
            Enable internal configurable AdSense overrides
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm">
              <span>Publisher ID (e.g. ca-pub-...)</span>
              <Input name="publisherId" defaultValue={initialConfig.publisherId} placeholder="Enter authorized ca-pub ID" />
            </label>
            <label className="space-y-1 text-sm">
              <span>Horizontal Band Slot ID</span>
              <Input name="horizontalSlot" defaultValue={initialConfig.horizontalSlot} />
            </label>
            <label className="space-y-1 text-sm">
              <span>In-Article Slot ID</span>
              <Input name="inArticleSlot" defaultValue={initialConfig.inArticleSlot} />
            </label>
            <label className="space-y-1 text-sm">
              <span>Sidebar Slot ID</span>
              <Input name="sidebarSlot" defaultValue={initialConfig.sidebarSlot} />
            </label>
          </div>
          <label className="block space-y-1 text-sm">
            <span>Ad-disabled modules (comma-separated, e.g. docverse)</span>
            <Input name="disabledHubs" defaultValue={initialConfig.disabledHubs.join(", ")} />
          </label>
          <label className="block space-y-1 text-sm">
            <span>Excluded routes (one per line)</span>
            <textarea name="excludedPaths" rows={4} defaultValue={initialConfig.excludedPaths.join("\n")} className="w-full rounded-md border bg-background p-3 font-mono text-xs" />
          </label>
          <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save AdSense settings"}</Button>
          {msg && <p role="status" className="text-sm text-muted-foreground">{msg}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
