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
        <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <MailCheck className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              CRM &amp; Outreach
            </p>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
              Business enquiries &amp; email alerts
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Review School ERP / sponsorship enquiries, record follow-ups, and dispatch opted-in alert digests.
            </p>
          </div>
        </div>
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
