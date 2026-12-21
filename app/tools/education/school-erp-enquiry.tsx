"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";

export function SchoolErpEnquiry() {
  const [institution, setInstitution] = useState("");
  const [contactName, setContactName] = useState("");
  const [email, setEmail] = useState("");
  const [studentCount, setStudentCount] = useState("250-1000");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!consent || busy) return;
    setBusy(true);
    setStatus("");
    try {
      const res = await fetch("/api/tools/business-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "school_erp", institution, contactName, email, studentCount, consent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit enquiry.");
      setStatus("Thank you! Your administrator demo request has been recorded.");
      trackToolEvent("business_enquiry_submitted", { tool_slug: "school-erp-enquiry", module_hub: "education" });
      setInstitution("");
      setContactName("");
      setEmail("");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to submit enquiry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input required placeholder="School / Institution Name" value={institution} onChange={(e) => setInstitution(e.target.value)} />
            <Input required placeholder="Administrator Name & Role" value={contactName} onChange={(e) => setContactName(e.target.value)} />
            <Input required type="email" placeholder="Official Work Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <GlassSelect value={studentCount} onChange={(e) => setStudentCount(e.target.value)} className="h-10 px-3 text-sm">
              <option value="Under 250">Under 250 students</option>
              <option value="250-1000">250–1,000 students</option>
              <option value="1000+">1,000+ students</option>
            </GlassSelect>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            I explicitly consent to ContentVerse contacting our institution regarding School ERP / CRM demos.
          </label>
          <Button loading={busy} type="submit" disabled={busy || !consent}>{busy ? "Submitting..." : "Request institutional demo"}</Button>
          {status && <p role="status" className="text-sm text-primary">{status}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
