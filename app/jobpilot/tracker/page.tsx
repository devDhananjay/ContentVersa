import { ClipboardList } from "lucide-react";
import { JobPilotTrackerClient } from "@/components/jobpilot/tracker-client";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";

export const metadata = {
  title: "Job Tracker — ContentVerse HirePilot",
};

export default function JobPilotTrackerPage() {
  return (
    <div className="container max-w-4xl space-y-8 py-10">
      <ToolWorkspaceHeader
        title="Job Tracker"
        description="Track your applications from the jobs you save through interviews and offers."
        category="HirePilot"
        icon={<ClipboardList />}
      />
      <JobPilotTrackerClient />
    </div>
  );
}
