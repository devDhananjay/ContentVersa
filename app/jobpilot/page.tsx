import Link from "next/link";
import { Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JobPilotHomeClient } from "@/components/jobpilot/home-client";
import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";

export default function JobPilotHomePage() {
  return (
    <div className="container max-w-3xl py-10 space-y-8">
      <ToolWorkspaceHeader
        title="ContentVerse HirePilot"
        description="Check your resume against a job description, draft a cover letter and track applications."
        category="Career tools"
        icon={<Target />}
        detail={
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href="/tools/resume-maker">Build a resume</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/jobpilot/tracker">Tracker</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/jobpilot/login?ext=1">Connect extension</Link>
            </Button>
          </div>
        }
      />
      <JobPilotHomeClient />
    </div>
  );
}
