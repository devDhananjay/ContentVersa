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
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">
          Visitor complaints
        </h1>
        <p className="text-muted-foreground mt-1">
          User-submitted reports on content, comments, and users.
        </p>
      </div>

      <AdminPageGuide summary="This is the moderation inbox for complaints submitted by visitors." steps={[{"title": "Pending", "description": "Complaints that still need a decision."}, {"title": "Inspect first", "description": "Open the reported item and read the complaint before taking action."}, {"title": "Resolve", "description": "Dismiss an invalid complaint, or choose an action and record a note."}]} links={[{"href": "/admin/notifications", "label": "Push delivery report"}, {"href": "/admin/analytics", "label": "Traffic & tool usage"}]} />
      <ReportsQueue initialReports={reports} initialCounts={counts} />
    </div>
  );
}
