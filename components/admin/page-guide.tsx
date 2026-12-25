import Link from "next/link";
import { ArrowUpRight, Info } from "lucide-react";

export function AdminPageGuide({ summary, steps, links = [] }: {
  summary: string;
  steps: { title: string; description: string }[];
  links?: { href: string; label: string }[];
}) {
  return <section aria-label="How to use this page" className="mb-6 rounded-2xl border bg-card p-5 sm:p-6">
    <p className="flex items-start gap-2 text-sm leading-relaxed"><Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />{summary}</p>
    <dl className="mt-5 grid gap-4 md:grid-cols-3">{steps.map(step => <div key={step.title} className="border-l-2 border-primary/20 pl-3">
      <dt className="text-sm font-semibold">{step.title}</dt><dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.description}</dd>
    </div>)}</dl>
    {links.length > 0 && <nav aria-label="Related admin pages" className="mt-5 flex flex-wrap gap-2">{links.map(link => <Link prefetch={false} key={link.href} href={link.href} className="inline-flex items-center gap-1 rounded-lg border px-3 py-2 text-sm hover:bg-muted">{link.label}<ArrowUpRight aria-hidden="true" className="size-3.5" /></Link>)}</nav>}
  </section>;
}
