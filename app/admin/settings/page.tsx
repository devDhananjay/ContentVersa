"use client";

import Link from "next/link";
import { FileCheck2, Flame, Globe, LayoutGrid, Megaphone, Save, Settings } from "lucide-react";
import { BrandingAssetsSetup } from "@/components/admin/branding-assets";
import { FirebasePushSetup } from "@/components/admin/firebase-push-setup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function CMSSettingsPage() {
  return (
    <div className="container py-8 max-w-3xl">
      <div className="flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
          <Settings className="size-5" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
            Platform configuration
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
            CMS settings
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Control homepage sections, banners and trending logic.
          </p>
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <BrandingAssetsSetup />
        <FirebasePushSetup />
        <Button asChild variant="outline" className="gap-2">
          <Link href="/admin/settings/exam-presets">
            <FileCheck2 className="size-4 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Manage exam document presets
          </Link>
        </Button>

        <section className="rounded-2xl border border-[#e5d9c7] bg-card p-6 shadow-sm dark:border-white/10">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold mb-5">
            <Globe className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Site identity
          </h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Site title</Label>
              <Input defaultValue="ContentVerse India" />
            </div>
            <div className="space-y-1.5">
              <Label>Tagline</Label>
              <Input defaultValue="Read. Create. Grow." />
            </div>
            <div className="space-y-1.5">
              <Label>Default meta description</Label>
              <Textarea defaultValue="ContentVerse India is the next-generation creator platform for blogs and content." />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e5d9c7] bg-card p-6 shadow-sm dark:border-white/10">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold mb-5">
            <LayoutGrid className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Homepage sections
          </h2>
          {[
            "Hero",
            "Trending Articles",
            "Featured Creators",
            "Popular Categories",
            "AI Recommended Reads",
            "Latest Blogs",
            "Editor's Pick",
            "Community Posts",
            "Weekly Trending",
            "Newsletter",
            "Testimonials",
          ].map((s) => (
            <div key={s} className="flex items-center justify-between py-3 border-b last:border-0 border-border/40">
              <Label>{s}</Label>
              <Switch defaultChecked />
            </div>
          ))}
        </section>

        <section className="rounded-2xl border border-[#e5d9c7] bg-card p-6 space-y-4 shadow-sm dark:border-white/10">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">
            <Flame className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Trending logic
          </h2>
          <div className="space-y-1.5">
            <Label>Trending threshold (likes/24h)</Label>
            <Input type="number" defaultValue={500} />
          </div>
          <div className="space-y-1.5">
            <Label>Refresh interval (minutes)</Label>
            <Input type="number" defaultValue={15} />
          </div>
        </section>

        <section className="rounded-2xl border border-[#e5d9c7] bg-card p-6 shadow-sm dark:border-white/10">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold mb-5">
            <Megaphone className="size-5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            Announcement banner
          </h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Banner message</Label>
              <Input placeholder="Drop a platform-wide announcement…" />
            </div>
            <div className="flex items-center justify-between">
              <Label>Show banner</Label>
              <Switch />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <Button variant="gradient" className="gap-2">
            <Save className="h-4 w-4" /> Save changes
          </Button>
        </div>
      </div>
    </div>
  );
}
