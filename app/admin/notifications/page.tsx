import { AdminReportRefresh } from "@/components/admin/report-refresh";
import { AdminPageGuide } from "@/components/admin/page-guide";
import { redirect } from "next/navigation";
import { Activity, Bell, BellRing, Check, Layers, MousePointer2, Send, Sparkles, UserRound, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/roles";
import { getAdminNotificationReach } from "@/lib/data/admin-notification-reach";
import { getPushDeliveryCounts, getPushOptInCounts } from "@/lib/notifications/push-delivery-metrics";

export const dynamic = "force-dynamic";

const number = new Intl.NumberFormat("en-IN");

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const session = await getCurrentUser();
  if (!session) redirect("/auth/sign-in?next=/admin/notifications");
  if (!isAdminRole(session.role)) redirect("/dashboard?error=admin_required");

  const days = (await searchParams).days === "7" ? 7 : 30;
  const [reach, delivery, optIns] = await Promise.all([
    getAdminNotificationReach(),
    getPushDeliveryCounts(days),
    getPushOptInCounts(days),
  ]);
  const totals = delivery?.reduce((sum, row) => ({
    attempts: sum.attempts + row.attempts,
    accepted: sum.accepted + row.accepted,
    received: sum.received + row.received,
    opened: sum.opened + row.opened,
    failed: sum.failed + row.failed,
  }), { attempts: 0, accepted: 0, received: 0, opened: 0, failed: 0 });
  const audienceCards = [
    { label: "Registered browsers", value: reach?.devices, note: "Saved registrations; browser permission may have changed", icon: Bell },
    { label: "Linked accounts", value: reach?.accounts, note: reach ? `${number.format(reach.accountDevices)} account-linked devices` : undefined, icon: Users },
    { label: "Guest browsers", value: reach?.browserOnlyDevices, note: "Devices with no linked account", icon: UserRound },
  ];
  const deliveryCards = [
    { label: "Sent", value: totals?.accepted, note: "Accepted by Firebase; delivery not yet confirmed", icon: Send },
    { label: "Receipt confirmed", value: totals?.received, note: "Confirmed by the browser", icon: Check },
    { label: "Clicked", value: totals?.opened, note: "Notification clicks recorded", icon: MousePointer2 },
  ];
  const topics = [
    { key: "newsletter", label: "Weekly newsletter", devices: reach?.newsletter },
    { key: "cricket", label: "Cricket match reminders", devices: reach?.cricket },
    { key: "trending", label: "Trending news", devices: reach?.trending },
    { key: "tools", label: "Jobs, exams and rates", devices: reach?.tools },
    { key: "account", label: "Account notifications (all event types)" },
  ];
  const knownTopics = new Set(topics.map(topic => topic.key));
  for (const row of delivery ?? []) {
    if (!knownTopics.has(row.topic)) topics.push({ key: row.topic, label: row.topic });
  }
  const display = (value: number | undefined) => value === undefined ? "—" : number.format(value);
  const optInCount = (event: string) => optIns ? optIns.find(row => row.event === event)?.count ?? 0 : undefined;

  return (
    <div className="container max-w-6xl space-y-8 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <BellRing className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Web push delivery
            </p>
            <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-3xl">Push notification report</h1>
            <p className="mt-0.5 text-sm text-muted-foreground">Browser push audience and delivery performance.</p>
          </div>
        </div>
        <AdminReportRefresh />
      </header>


      <AdminPageGuide summary="These are browser push metrics. A website visit does not automatically create a push subscription." steps={[{"title": "Audience", "description": "Saved browser registrations, split into account-linked and guest devices. OS permission changes may not be known yet."}, {"title": "Sent vs received", "description": "Sent means the push provider accepted it. Received requires a browser acknowledgement; it does not prove the banner was read."}, {"title": "Clicked", "description": "Notification clicks reported by browsers. Missing receipts do not prove that delivery failed."}]} links={[{"href": "/admin/enquiries", "label": "Email alerts"}, {"href": "/admin/page-visits", "label": "Website visitors"}]} />
      <section aria-labelledby="notification-audience-heading" className="space-y-3">
        <h2 id="notification-audience-heading" className="flex items-center gap-2 font-display text-xl font-bold">
          <Users className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          Current audience
        </h2>
        <dl className="grid gap-3 sm:grid-cols-3">
          {audienceCards.map(({ label, value, note, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-[#e5d9c7] bg-card p-4 shadow-sm sm:p-5 dark:border-white/10">
              <dt className="flex items-center gap-2 text-sm font-medium"><Icon aria-hidden="true" className="size-4 text-muted-foreground" />{label}</dt>
              <dd className="mt-2 text-3xl font-bold tabular-nums">{display(value)}</dd>
              {note && <dd className="mt-1 text-sm text-muted-foreground">{note}</dd>}
            </div>
          ))}
        </dl>
        {reach ? (
          <p className="text-sm text-muted-foreground">One signed-in account can have several devices. Guest counts are per browser.</p>
        ) : <p role="alert" className="text-sm text-muted-foreground">Current audience counts are temporarily unavailable.</p>}
      </section>

      <section aria-labelledby="notification-delivery-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="notification-delivery-heading" className="flex items-center gap-2 font-display text-xl font-bold">
            <Activity className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Delivery activity
          </h2>
          <nav aria-label="Delivery period" className="flex gap-1 rounded-xl border bg-card p-1">
            {[7, 30].map(period => (
              <a key={period} href={`?days=${period}`} aria-current={days === period ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-sm ${days === period ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
                {period} days
              </a>
            ))}
          </nav>
        </div>
        <dl className="grid gap-3 sm:grid-cols-3">
          {deliveryCards.map(({ label, value, note, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-[#e5d9c7] bg-card p-4 shadow-sm sm:p-5 dark:border-white/10">
              <dt className="flex items-center gap-2 text-sm font-medium"><Icon aria-hidden="true" className="size-4 text-muted-foreground" />{label}</dt>
              <dd className="mt-2 text-3xl font-bold tabular-nums">{display(value)}</dd>
              <dd className="mt-1 text-sm text-muted-foreground">{note}</dd>
            </div>
          ))}
        </dl>
        {totals && <p className="text-sm text-muted-foreground">{number.format(totals.attempts)} attempts · {number.format(totals.failed)} failed</p>}
        <p className="text-sm text-muted-foreground">
          Delivery counts start when tracking was enabled. Received counts come from browsers that report a receipt. An opened notification also counts as received.
        </p>
        {!!totals?.accepted && totals.received === 0 && <p role="status" className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">The provider accepted sends, but no browser receipts were recorded in this period. Delivery remains unconfirmed. Check a subscribed browser and its service worker before interpreting this as a delivery failure.</p>}
        {!delivery && <p role="alert" className="text-sm text-muted-foreground">Delivery metrics are temporarily unavailable.</p>}
        {totals?.attempts === 0 && <p className="text-sm text-muted-foreground">No tracked sends in this period yet.</p>}
      </section>

      <section className="space-y-3 rounded-2xl border border-[#e5d9c7] bg-card p-4 shadow-sm sm:p-5 dark:border-white/10" aria-labelledby="notification-opt-in-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-1">
          <h2 id="notification-opt-in-heading" className="flex items-center gap-2 font-display text-xl font-bold">
            <Sparkles className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Opt-in activity
          </h2>
          <span className="text-sm text-muted-foreground">Last {days} days</span>
        </div>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[["shown", "Prompt shown"], ["clicked", "Enable clicked"], ["enabled", "Enabled"], ["failed", "Setup errors"]].map(([event, label]) => (
            <div key={event}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-2xl font-bold tabular-nums">{display(optInCount(event))}</dd>
            </div>
          ))}
        </dl>
        {optIns ? (
          <>
            <p className="text-sm text-muted-foreground">
              {display(optInCount("blocked"))} blocked · {display(optInCount("unsupported"))} unavailable · {display(optInCount("needs_home_screen"))} need the iPhone or iPad Home Screen
            </p>
            <p className="text-xs text-muted-foreground">Each browser counts once per day at each step. Counts start when opt-in activity tracking was enabled.</p>
          </>
        ) : <p role="alert" className="text-sm text-muted-foreground">Opt-in activity is temporarily unavailable.</p>}
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#e5d9c7] bg-card shadow-sm dark:border-white/10" aria-labelledby="notification-topics-heading">
        <h2 id="notification-topics-heading" className="flex items-center gap-2 p-5 font-display text-xl font-bold">
          <Layers className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          Activity by topic
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead className="border-y bg-muted/50 text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 text-left font-medium">Topic</th>
                {["Devices on", "Accepted", "Receipt confirmed", "Clicked", "Failed"].map(label => (
                  <th scope="col" key={label} className="px-3 py-3 text-right font-medium last:pr-5">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {topics.map(({ key, label, devices }) => {
                const row = delivery?.find(item => item.topic === key);
                const metrics = delivery ? [row?.accepted ?? 0, row?.received ?? 0, row?.opened ?? 0, row?.failed ?? 0] : [];
                return (
                  <tr key={key}>
                    <th scope="row" className="px-5 py-3 text-left font-medium">{label}</th>
                    <td className="px-3 py-3 text-right tabular-nums">{display(devices)}</td>
                    {Array.from({ length: 4 }, (_, index) => (
                      <td key={index} className="px-3 py-3 text-right tabular-nums last:pr-5">{display(metrics[index])}</td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
