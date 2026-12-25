import { AdminPageGuide } from "@/components/admin/page-guide";
import Link from "next/link";
import { ArrowLeft, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isEmailConfigured } from "@/lib/email/mailer";
import { listAlertSubscriptions, listBusinessEnquiries } from "@/lib/tools/alerts-store";
import { EnquiriesClient } from "./enquiries-client";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const [enquiries, subscriptions] = await Promise.all([
    listBusinessEnquiries(),
    listAlertSubscriptions(),
  ]);

  return (
    <div className="container max-w-5xl space-y-8 py-8">
      <div>
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="-ml-2 mb-4 gap-1.5">
            <ArrowLeft className="h-4 w-4" /> Admin home
          </Button>
        </Link>
        <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight">
          <MailCheck className="h-8 w-8 text-primary" />
          Business enquiries &amp; email alerts
        </h1>
        <p className="mt-1 text-muted-foreground">
          Review School ERP / sponsorship enquiries, record follow-ups, and dispatch opted-in alert digests.
        </p>
      </div>

      <AdminPageGuide summary="Business enquiries and email subscriptions are separate from browser push notifications." steps={[{"title": "Enquiries", "description": "Review the request, update its status and save internal follow-up notes."}, {"title": "Follow-up email", "description": "An email is sent only when Send follow-up email is checked."}, {"title": "Alert digest", "description": "Choose a topic and write the email. A test address sends only to that address."}]} links={[{"href": "/admin/notifications", "label": "Browser push report"}]} />
      <EnquiriesClient
        enquiries={enquiries}
        subscriptions={subscriptions}
        smtpConfigured={isEmailConfigured()}
      />
    </div>
  );
}
