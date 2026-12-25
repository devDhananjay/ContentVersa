import { Bell } from "lucide-react";
import Link from "next/link";
import { EDITORIAL_PUSH_SETTINGS_PATH } from "@/lib/notifications/editorial-topics";
import { withLocalePrefix } from "@/lib/i18n/config";
import { EnablePushButton } from "@/components/notifications/enable-push-button";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import { PageBack } from "@/components/site/page-back";
import { buildMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { ALERT_TOPICS } from "@/lib/tools/alert-topics";
import { AlertsClient } from "./alerts-client";

export const metadata = { ...buildMetadata({
  title: "Optional Job, Exam & Gold Alerts | ContentVerse India",
  description: "Opt in with explicit consent to receive ContentVerse India job notifications, exam deadline reminders and gold rate digests.",
  path: "/tools/alerts",
  keywords: ["job alerts India", "exam deadline reminders", "gold price alerts"],
  noIndex: true,
}), referrer: "no-referrer" as const };

export default async function ToolAlertsPage({
  searchParams,
}: {
  searchParams: Promise<{ unsubscribe?: string; confirm?: string; topic?: string }>;
}) {
  const [{ unsubscribe, confirm, topic }, locale] = await Promise.all([searchParams, getRequestLocale()]);
  const hi = locale === "hi";
  const link = typeof unsubscribe === "string" ? { action: "unsubscribe" as const, token: unsubscribe }
    : typeof confirm === "string" ? { action: "confirm" as const, token: confirm } : undefined;
  const initialTopic = ALERT_TOPICS.find((item) => item === topic) ?? "job_alerts";
  return (
    <div className="container max-w-3xl space-y-8 py-8 md:py-10">
      <PageBack href="/tools" label={hi ? "इंडिया टूल्स" : "India Tools"} />
      <ToolWorkspaceHeader title={hi ? "ईमेल और ब्राउज़र अलर्ट" : "Email and browser alerts"} description={hi ? "नौकरी, परीक्षा की अंतिम तारीख और सोने-चांदी के भाव के अपडेट पाएं।" : "Get job digests, exam deadline reminders or gold and silver rate summaries."} category="India Tools" icon={<Bell />} />
      {!link && <Link id="contentverse-notifications" href={withLocalePrefix(EDITORIAL_PUSH_SETTINGS_PATH, locale)} className="inline-block scroll-mt-32 text-sm underline underline-offset-4">
        {hi ? "प्रोफ़ाइल में न्यूज़लेटर, क्रिकेट और खबरों के अलर्ट सेट करें" : "Manage newsletter, cricket and news alerts in your profile"}
      </Link>}
      {!link && <EnablePushButton initialTopic={initialTopic} /> }
      <AlertsClient link={link} initialTopic={initialTopic} />
    </div>
  );
}
