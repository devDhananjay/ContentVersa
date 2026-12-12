import { PageBack } from "@/components/site/page-back";
import { buildMetadata } from "@/lib/seo";
import { AlertsClient } from "./alerts-client";

export const metadata = buildMetadata({
  title: "Optional Job, Exam & Gold Alerts | ContentVerse India",
  description: "Opt in with explicit consent to receive ContentVerse India job notifications, exam deadline reminders and gold rate digests.",
  path: "/tools/alerts",
  keywords: ["job alerts India", "exam deadline reminders", "gold price alerts"],
  noIndex: true,
});

export default async function ToolAlertsPage({
  searchParams,
}: {
  searchParams: Promise<{ unsubscribe?: string }>;
}) {
  const { unsubscribe } = await searchParams;
  return (
    <div className="container max-w-3xl space-y-8 py-8 md:py-10">
      <PageBack href="/tools" label="India Tools" />
      <header className="space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight">Optional Alerts &amp; Reminders</h1>
        <p className="text-muted-foreground">
          Subscribe with explicit consent for government/private job digests, exam deadline reminders, or gold price summaries. Basic tools never require registration.
        </p>
      </header>
      <AlertsClient unsubscribeToken={unsubscribe} />
    </div>
  );
}
