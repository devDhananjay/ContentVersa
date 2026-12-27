import { Flag } from "lucide-react";
import { AdminPageGuide } from "@/components/admin/page-guide";
import { ReportsQueue } from "@/components/admin/reports-queue";
import { getAdminReports, getAdminReportsCounts } from "@/lib/data/admin-reports";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const [reports, counts] = await Promise.all([
    getAdminReports("PENDING"),
    getAdminReportsCounts(),
  ]);

  return (
    <div className="container py-8 max-w-5xl">
      <div className="mb-8 flex items-center gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
          <Flag className="size-5" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
            Moderation inbox
          </p>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            Visitor complaints
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            User-submitted reports on content, comments, and users.
          </p>
        </div>
      </div>

      <AdminPageGuide summary="This is the moderation inbox for complaints submitted by visitors." steps={[{"title": "Pending", "description": "Complaints that still need a decision."}, {"title": "Inspect first", "description": "Open the reported item and read the complaint before taking action."}, {"title": "Resolve", "description": "Dismiss an invalid complaint, or choose an action and record a note."}]} links={[{"href": "/admin/notifications", "label": "Push delivery report"}, {"href": "/admin/analytics", "label": "Traffic & tool usage"}]} />
      <ReportsQueue initialReports={reports} initialCounts={counts} />
    </div>
  );
}
