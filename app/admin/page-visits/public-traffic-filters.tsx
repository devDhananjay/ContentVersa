"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function PublicTrafficFilters({ from, to, today, selectedModule, presets }: {
  from: string;
  to: string;
  today: string;
  selectedModule: string;
  presets: { label: string; href: string; active: boolean }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function apply(href: string) {
    startTransition(() => {
      if (href === window.location.pathname + window.location.search) router.refresh();
      else router.push(href, { scroll: false });
    });
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const query = new URLSearchParams({
      from: String(fields.get("from")),
      to: String(fields.get("to")),
    });
    if (selectedModule) query.set("module", selectedModule);
    apply(`/admin/page-visits?${query}`);
  }

  return (
    <form action="/admin/page-visits" method="get" onSubmit={onSubmit}
      className="flex flex-wrap items-end gap-3" aria-busy={pending}>
      {selectedModule && <input type="hidden" name="module" value={selectedModule} />}
      <label className="space-y-1 text-sm font-medium">
        <span>From date (IST)</span>
        <Input type="date" name="from" defaultValue={from} max={today} required />
      </label>
      <label className="space-y-1 text-sm font-medium">
        <span>To date (IST)</span>
        <Input type="date" name="to" defaultValue={to} max={today} required />
      </label>
      <Button type="submit" loading={pending} className="h-11">Apply filters</Button>
      <nav aria-label="Traffic date presets" className="flex flex-wrap gap-1">
        {presets.map(({ label, href, active }) => (
          <Button key={label} asChild variant={active ? "secondary" : "ghost"} className="h-11">
            <Link href={href} aria-current={active ? "date" : undefined} prefetch={false}
              onNavigate={(event) => {
                event.preventDefault();
                apply(href);
              }}>{label}</Link>
          </Button>
        ))}
      </nav>
      <span role="status" className="sr-only">{pending ? "Updating traffic report" : ""}</span>
    </form>
  );
}
