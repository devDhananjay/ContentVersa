"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { AlertSubscriptionRecord, BusinessEnquiryRecord } from "@/lib/tools/alerts-store";
import { getPartnershipOffer } from "@/lib/site/partnership-offers";
import { dispatchAlertDigestAction, updateEnquiryAction } from "./actions";

export function EnquiriesClient({
  enquiries,
  subscriptions,
  smtpConfigured,
}: {
  enquiries: Array<BusinessEnquiryRecord & { key: string }>;
  subscriptions: Array<AlertSubscriptionRecord & { key: string }>;
  smtpConfigured: boolean;
}) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [digestTopic, setDigestTopic] = useState("exam_alerts");
  const [digestSubject, setDigestSubject] = useState("");
  const [digestBody, setDigestBody] = useState("");

  function loadWeeklyExamTemplate() {
    setDigestTopic("exam_alerts");
    setDigestSubject("Weekly Exam Digest: UPSC CDS I & NDA I 2027 Deadline (22 Dec 2026)");
    setDigestBody(
      [
        "ContentVerse India Weekly Exam Digest",
        "",
        "1. UPSC CDS (I) 2027 & NDA & NA (I) 2027 — Applications close 22 Dec 2026, 6:00 PM IST.",
        "Official Notices: https://www.upsc.gov.in/active-examinations/",
        "Apply Portal: https://upsconline.nic.in/",
        "Prepare exact photo (20-200 KB) & triple signature (20-100 KB) + checklist: https://contentverse.co.in/tools/docverse/exam-documents",
        "",
        "Note: Always confirm final dates and eligibility directly on the official commission portal.",
      ].join("\n"),
    );
  }

  const filtered = enquiries.filter((e) => statusFilter === "all" || e.status === statusFilter);
  const activeSubs = subscriptions.filter((s) => s.active);

  return (
    <div className="space-y-8">
      {msg && <p role="status" className="rounded-lg border bg-muted/40 px-4 py-2 text-sm">{msg}</p>}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Business Enquiries ({filtered.length})</CardTitle>
          <GlassSelect value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 px-3 text-xs">
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="reviewed">Reviewed</option>
            <option value="contacted">Contacted</option>
            <option value="closed">Closed</option>
          </GlassSelect>
        </CardHeader>
        <CardContent className="space-y-4">
          {filtered.length === 0 ? (
            <p className="text-sm text-muted-foreground">No business enquiries recorded yet.</p>
          ) : (
            filtered.map((item) => (
              <form
                key={item.key}
                className="space-y-3 rounded-xl border p-4 text-sm"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  start(async () => {
                    const res = await updateEnquiryAction(fd);
                    setMsg(res.message);
                  });
                }}
              >
                <input type="hidden" name="key" value={item.key} />
                <input type="hidden" name="replyEmail" value={item.email} />
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <p className="font-semibold">{item.institution} · {getPartnershipOffer(item.offer)?.title ?? item.kind}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.contactName} · {item.email} {item.studentCount ? `· ${item.studentCount}` : ""} · Submitted {item.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <GlassSelect name="status" defaultValue={item.status} className="h-9 px-2 text-xs">
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </GlassSelect>
                </div>
                {item.notes && <p className="whitespace-pre-wrap break-words text-muted-foreground">{item.notes}</p>}
                <Input name="followUpNotes" defaultValue={item.followUpNotes} placeholder="Internal follow-up notes" />
                <div className="space-y-2 border-t pt-2">
                  <label className="flex items-center gap-2 text-xs">
                    <input type="checkbox" name="sendReply" /> Send follow-up email to {item.email} {!smtpConfigured && "(SMTP not configured)"}
                  </label>
                  <Input name="replyMessage" placeholder="Optional follow-up email message" />
                </div>
                <div className="flex items-center justify-between">
                  <Button type="submit" size="sm" disabled={pending}>Save &amp; update</Button>
                  {item.lastEmailedAt && <span className="text-xs text-muted-foreground">Last emailed {item.lastEmailedAt.slice(0, 10)}</span>}
                </div>
              </form>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Opted-in Alert Subscribers ({activeSubs.length} active / {subscriptions.length} total) &amp; Digest Dispatch</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            className="grid gap-3 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              start(async () => {
                const res = await dispatchAlertDigestAction(fd);
                setMsg(res.message);
              });
            }}
          >
            <GlassSelect
              name="topic"
              value={digestTopic}
              onChange={(e) => setDigestTopic(e.target.value)}
              className="h-10 px-3 text-sm"
            >
              <option value="job_alerts">Job Alerts ({activeSubs.filter((s) => s.topic === "job_alerts").length} active)</option>
              <option value="exam_alerts">Exam Alerts ({activeSubs.filter((s) => s.topic === "exam_alerts").length} active)</option>
              <option value="gold_price_alerts">Gold Alerts ({activeSubs.filter((s) => s.topic === "gold_price_alerts").length} active)</option>
            </GlassSelect>
            <Input name="testEmail" type="email" placeholder="Optional staging test email (sends only here)" />
            <Input
              name="subject"
              value={digestSubject}
              onChange={(e) => setDigestSubject(e.target.value)}
              placeholder="Digest Email Subject"
              className="sm:col-span-2"
              required
            />
            <textarea
              name="body"
              rows={5}
              value={digestBody}
              onChange={(e) => setDigestBody(e.target.value)}
              placeholder="Digest message body..."
              className="sm:col-span-2 rounded-md border bg-background p-3 text-sm"
              required
            />
            <div className="sm:col-span-2 flex flex-wrap gap-2">
              <Button type="submit" disabled={pending}>{pending ? "Dispatching..." : "Send alert digest"}</Button>
              <Button type="button" variant="outline" onClick={loadWeeklyExamTemplate}>
                Load Weekly Exam Digest Template
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
