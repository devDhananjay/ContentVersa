import type { Metadata } from "next";
import { PageBack } from "@/components/site/page-back";
import { buildMetadata } from "@/lib/seo";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY } from "@/lib/site-contact";

export const metadata: Metadata = buildMetadata({
  title: "Grievance Redressal — ContentVerse India",
  description:
    "Grievance Officer contact and complaint resolution process under Indian IT Rules and DPDP Act, 2023.",
  path: "/grievance",
});

export default function GrievancePage() {
  return (
    <main className="container max-w-3xl py-12 space-y-6">
      <PageBack href="/" label="Home" />
      <header className="space-y-2 border-b pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Compliance</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Grievance Redressal</h1>
        <p className="text-xs text-muted-foreground">Last updated: December 2026</p>
      </header>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          In accordance with the Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021 and the Digital Personal Data Protection Act, 2023, users may submit content, privacy, billing, or correction grievances to our Grievance Desk.
        </p>
        <div className="rounded-xl border bg-card p-5 space-y-2 text-foreground">
          <p className="font-semibold">Grievance Desk — ContentVerse India</p>
          <p className="text-sm text-muted-foreground">
            Email:{" "}
            <a href={`mailto:${CONTACT_EMAIL}?subject=Grievance%20Redressal`} className="text-primary underline">
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="text-sm text-muted-foreground">Phone: {CONTACT_PHONE_DISPLAY}</p>
          <p className="text-xs text-muted-foreground pt-1">
            Acknowledgement within 24 hours; resolution within 15 days of receipt.
          </p>
        </div>
      </div>
    </main>
  );
}
