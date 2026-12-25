"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { EDITORIAL_STAGES } from "@/lib/admin/editorial-constants";
import type { EditorialItem, RedirectRule } from "@/lib/admin/expansion-store";
import { deleteSettingKeyAction, saveEditorialItemAction, saveRedirectRuleAction } from "./actions";

export function EditorialClient({
  items,
  redirects,
  staticRedirectCount,
}: {
  items: EditorialItem[];
  redirects: RedirectRule[];
  staticRedirectCount: number;
}) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const [stageFilter, setStageFilter] = useState("ALL");

  const filtered = items.filter((i) => stageFilter === "ALL" || i.stage === stageFilter);

  return (
    <div className="space-y-8">
      {msg && <p role="status" className="rounded-lg border bg-muted/40 px-4 py-2 text-sm">{msg}</p>}

      <Card>
        <CardHeader>
          <CardTitle>Plan an article</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const form = e.currentTarget;
              start(async () => {
                const res = await saveEditorialItemAction(fd);
                setMsg(res.message);
                if (res.ok) form.reset();
              });
            }}
          >
            <label className="space-y-1 text-sm"><span className="block">Article / Guide Title</span><Input name="title" placeholder="Article / Guide Title" required /></label>
            <label className="space-y-1 text-sm"><span className="block">Topic Cluster (e.g. docverse-exam, bizverse-gst)</span><Input name="topicCluster" placeholder="Topic Cluster (e.g. docverse-exam, bizverse-gst)" required /></label>
            <label className="space-y-1 text-sm"><span className="block">Primary Target Keyword</span><Input name="targetKeyword" placeholder="Primary Target Keyword" required /></label>
            <GlassSelect name="searchIntent" defaultValue="informational" className="h-10 px-3 text-sm">
              <option value="informational">Informational intent</option>
              <option value="transactional">Transactional / Tool intent</option>
              <option value="navigational">Navigational intent</option>
            </GlassSelect>
            <GlassSelect name="stage" defaultValue="Draft" className="h-10 px-3 text-sm">
              {EDITORIAL_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </GlassSelect>
            <label className="space-y-1 text-sm"><span className="block">Author / Reviewer Name</span><Input name="assignedAuthor" placeholder="Author / Reviewer Name" required /></label>
            <label className="space-y-1 text-sm"><span className="block">Due date</span><Input name="targetDate" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /></label>
            <label className="space-y-1 text-sm"><span className="block">Editorial / source notes (optional)</span><Input name="notes" placeholder="Editorial / source notes (optional)" /></label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="sourceVerified" /> Primary / official sources verified
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="copyrightChecked" /> Originality &amp; copyright check passed
            </label>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save editorial record"}</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-4">
          <CardTitle>Content calendar &amp; workflow ({filtered.length})</CardTitle>
          <GlassSelect value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className="h-9 px-3 text-xs">
            <option value="ALL">All stages</option>
            {EDITORIAL_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
          </GlassSelect>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">{items.length ? "No entries match this stage. Choose All stages to see your content plan." : "No content plans yet. Add a title, author and due date above."}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3">Title &amp; Keyword</th>
                    <th className="py-2 pr-3">Cluster / Intent</th>
                    <th className="py-2 pr-3">Stage</th>
                    <th className="py-2 pr-3">Author &amp; Date</th>
                    <th className="py-2 pr-3">Checks</th>
                    <th className="py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-2 pr-3">
                        <p className="font-medium text-sm">{item.title}</p>
                        <p className="text-muted-foreground">{item.targetKeyword}</p>
                      </td>
                      <td className="py-2 pr-3">{item.topicCluster} · {item.searchIntent}</td>
                      <td className="py-2 pr-3 font-medium">{item.stage}</td>
                      <td className="py-2 pr-3">{item.assignedAuthor} · {item.targetDate}</td>
                      <td className="py-2 pr-3">
                        {item.sourceVerified ? "Sources OK" : "Sources pending"} · {item.copyrightChecked ? "Originality OK" : "Check pending"}
                      </td>
                      <td className="py-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => start(async () => {
                            if (!window.confirm(`Remove the planning record for “${item.title}”? The article itself will remain unchanged.`)) return;
                            const res = await deleteSettingKeyAction("editorial.item.", item.id);
                            setMsg(res.ok ? "Planning record removed." : "Could not remove the record.");
                          })}
                        >
                          Remove
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Redirect management ({staticRedirectCount} static + {redirects.length} dynamic rules)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            className="grid gap-3 lg:grid-cols-[1fr_1fr_auto_auto_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const form = e.currentTarget;
              start(async () => {
                const res = await saveRedirectRuleAction(fd);
                setMsg(res.message);
                if (res.ok) form.reset();
              });
            }}
          >
            <label className="space-y-1 text-sm"><span className="block">/old-path</span><Input name="source" placeholder="/old-path" required /></label>
            <label className="space-y-1 text-sm"><span className="block">/new-canonical-path</span><Input name="destination" placeholder="/new-canonical-path" required /></label>
            <GlassSelect name="code" defaultValue="301" className="h-10 px-2 text-sm">
              <option value="301">301 · Permanent</option>
              <option value="302">302 · Temporary</option>
            </GlassSelect>
            <label className="flex items-center gap-1.5 text-xs">
              <input type="checkbox" name="active" defaultChecked /> Active
            </label>
            <Button type="submit" disabled={pending}>Add rule</Button>
          </form>
          {redirects.length > 0 && (
            <ul className="space-y-2 text-xs">
              {redirects.map((r) => (
                <li key={r.id} className="flex items-center justify-between rounded border px-3 py-2">
                  <span><code>{r.source}</code> → <code>{r.destination}</code> ({r.code}, {r.active ? "active" : "paused"})</span>
                  <Button type="button" variant="ghost" size="sm" onClick={() => start(async () => { if (!window.confirm(`Remove redirect ${r.source} → ${r.destination}?`)) return; const res = await deleteSettingKeyAction("seo.redirect.", r.id); setMsg(res.ok ? "Redirect removed." : "Could not remove the redirect."); })}>
                    Delete
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
