import type { Metadata } from "next";
import { PageBack } from "@/components/site/page-back";
import { buildMetadata } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-contact";

export const metadata: Metadata = buildMetadata({
  title: "DMCA & Copyright Policy — ContentVerse India",
  description:
    "How to report copyright or intellectual property concerns on ContentVerse India.",
  path: "/dmca",
});

export default function DmcaPage() {
  return (
    <main className="container max-w-3xl py-12 space-y-6">
      <PageBack href="/" label="Home" />
      <header className="space-y-2 border-b pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Legal</p>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">DMCA &amp; Copyright Policy</h1>
        <p className="text-xs text-muted-foreground">Last updated: December 2026</p>
      </header>
      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          ContentVerse India respects intellectual property rights. News briefings include source attribution and links to original publishers, and user-submitted articles are subject to our editorial guidelines.
        </p>
        <p>
          If you believe any content, image, or excerpt on contentverse.co.in infringes your copyright, send a takedown notice to{" "}
          <a href={`mailto:${CONTACT_EMAIL}?subject=DMCA%20Notice`} className="text-primary underline">{CONTACT_EMAIL}</a>{" "}
          including:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>The exact ContentVerse URL(s) in question.</li>
          <li>Identification of the copyrighted work and proof of ownership/authorization.</li>
          <li>Your full name, organization, and contact details.</li>
        </ul>
        <p>Verified requests are reviewed and acted upon promptly within 24–48 business hours.</p>
      </div>
    </main>
  );
}
