"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type FormEvent } from "react";
import { Calendar, Clock, Layers, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FilterButton } from "@/components/ui/filter-button";
import { Input } from "@/components/ui/input";

export function PublicTrafficFilters({ from, to, today, selectedModule, query = "", modules = [], presets }: {
  from: string;
  to: string;
  today: string;
  selectedModule: string;
  query?: string;
  modules?: Array<{ slug: string; name: string }>;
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
    const mod = String(fields.get("module") ?? selectedModule ?? "").trim();
    const q = String(fields.get("q") ?? "").trim();
    const params = new URLSearchParams({
      from: String(fields.get("from")),
      to: String(fields.get("to")),
    });
    if (mod) params.set("module", mod);
    if (q) params.set("q", q);
    apply(`/admin/page-visits?${params}`);
  }

  return (
    <form action="/admin/page-visits" method="get" onSubmit={onSubmit}
      className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#e5d9c7] bg-card p-4 shadow-sm dark:border-white/10" aria-busy={pending}>
      <label className="space-y-1 text-sm font-medium">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          From date (IST)
        </span>
        <Input type="date" name="from" defaultValue={from} max={today} required />
      </label>
      <label className="space-y-1 text-sm font-medium">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          To date (IST)
        </span>
        <Input type="date" name="to" defaultValue={to} max={today} required />
      </label>
      {modules.length > 0 && (
        <label className="space-y-1 text-sm font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Layers className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Module
          </span>
          <select
            name="module"
            defaultValue={selectedModule}
            className="site-form-field flex h-11 rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-10 md:text-sm"
          >
            <option value="">All modules</option>
            {modules.map((m) => (
              <option key={m.slug} value={m.slug}>{m.name}</option>
            ))}
          </select>
        </label>
      )}
      <label className="min-w-[12rem] flex-1 space-y-1 text-sm font-medium sm:max-w-xs">
        <span className="inline-flex items-center gap-1.5">
          <Search className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          Filter page path
        </span>
        <Input type="search" name="q" defaultValue={query} placeholder="e.g. /tools/ or /sports" />
      </label>
      <FilterButton loading={pending} className="h-11">
        Apply filters
      </FilterButton>
      <nav aria-label="Traffic date presets" className="flex flex-wrap gap-1">
        {presets.map(({ label, href, active }) => (
          <Button key={label} asChild variant={active ? "secondary" : "ghost"} className="h-11 gap-1.5">
            <Link href={href} aria-current={active ? "date" : undefined} prefetch={false}
              onNavigate={(event) => {
                event.preventDefault();
                apply(href);
              }}>
              <Clock className="size-3.5 opacity-70" aria-hidden="true" />
              {label}
            </Link>
          </Button>
        ))}
      </nav>
      <span role="status" className="sr-only">{pending ? "Updating traffic report" : ""}</span>
    </form>
  );
}
