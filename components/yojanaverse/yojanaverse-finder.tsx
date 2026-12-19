"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useEffect, useMemo, useState } from "react";
import { Bookmark, CheckCircle2, ExternalLink, FileCheck2, Landmark, Search, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import { VERIFIED_SCHEMES, type GovtScheme, type SchemeCategory } from "@/lib/yojanaverse/schemes";

const SAVED_KEY = "cv_yojanaverse_saved_v1";

export function YojanaVerseFinder({ initialSchemeId }: { initialSchemeId?: string }) {
  const initialScheme = VERIFIED_SCHEMES.find((scheme) => scheme.id === initialSchemeId) ?? null;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SchemeCategory | "ALL">("ALL");
  const [age, setAge] = useState<string>(initialScheme ? "" : "28");
  const [group, setGroup] = useState<"all" | "farmer" | "women" | "student" | "senior" | "msme" | "worker">("all");
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<GovtScheme | null>(initialScheme ?? VERIFIED_SCHEMES[0]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) setSavedIds(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  function toggleSave(id: string) {
    const next = savedIds.includes(id) ? savedIds.filter((x) => x !== id) : [...savedIds, id];
    setSavedIds(next);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    trackToolEvent("tool_favourited", { tool_slug: id, module_hub: "yojanaverse" });
  }

  const ageNum = Number(age);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_SCHEMES.filter((s) => {
      if (showSavedOnly && !savedIds.includes(s.id)) return false;
      if (category !== "ALL" && s.category !== category) return false;
      if (group !== "all" && !s.targetGroups.includes(group) && !s.targetGroups.includes("all")) return false;
      if (Number.isFinite(ageNum) && ageNum > 0) {
        if (s.minAge != null && ageNum < s.minAge) return false;
        if (s.maxAge != null && ageNum > s.maxAge) return false;
      }
      if (q && !`${s.name} ${s.department} ${s.category} ${s.benefits}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, category, group, ageNum, showSavedOnly, savedIds]);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs space-y-1">
        <p className="font-semibold inline-flex items-center gap-1.5">
          <ShieldAlert className="h-4 w-4 text-amber-500" /> Independent Information Notice
        </p>
        <p className="text-muted-foreground">
          ContentVerse is an independent utility platform and has <strong>no official affiliation</strong> with any government ministry. YojanaVerse never asks for Aadhaar numbers, OTPs, or bank credentials. Eligibility results below are preliminary guidance only — always apply and verify rules exclusively on the official <code>.gov.in</code> / <code>.nic.in</code> portals linked below.
        </p>
      </div>

      {/* Preliminary Eligibility Questionnaire & Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Landmark className="h-5 w-5 text-primary" />
            Scheme Finder &amp; Preliminary Eligibility Check
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs font-medium space-y-1 lg:col-span-2">
            <span>Search Schemes</span>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. Kisan, Housing, Pension, MUDRA..." />
            </div>
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Category</span>
            <GlassSelect value={category} onChange={(e) => setCategory(e.target.value as SchemeCategory | "ALL")} className="h-10 w-full px-3 text-sm">
              <option value="ALL">All Categories</option>
              {["Farmer", "Women", "Student", "Senior Citizen", "Pension", "Housing", "Healthcare", "Employment", "MSME", "Education", "Citizen Services"].map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </GlassSelect>
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Your Profile</span>
            <GlassSelect value={group} onChange={(e) => setGroup(e.target.value as typeof group)} className="h-10 w-full px-3 text-sm">
              <option value="all">All Citizens</option>
              <option value="farmer">Farmer</option>
              <option value="women">Women / Girl Child</option>
              <option value="student">Student</option>
              <option value="senior">Senior Citizen (60+)</option>
              <option value="msme">Business / MSME</option>
              <option value="worker">Artisan / Worker</option>
            </GlassSelect>
          </label>
          <label className="text-xs font-medium space-y-1">
            <span>Age (Years, optional)</span>
            <Input type="number" min="0" max="110" value={age} onChange={(e) => setAge(e.target.value)} />
          </label>
          <div className="col-span-full flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
            <span className="text-muted-foreground">Showing {filtered.length} verified central scheme(s)</span>
            <Button type="button" size="sm" variant={showSavedOnly ? "default" : "outline"} onClick={() => setShowSavedOnly((s) => !s)}>
              <Bookmark className="mr-1.5 h-3.5 w-3.5" /> Saved Schemes ({savedIds.length})
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-1">
          {filtered.map((s) => {
            const active = selected?.id === s.id;
            const saved = savedIds.includes(s.id);
            return (
              <div
                key={s.id}
                className={`rounded-xl border p-4 cursor-pointer transition ${active ? "border-primary bg-primary/5" : "hover:border-primary/40"}`}
                onClick={() => setSelected(s)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <Badge variant="outline" className="text-[10px]">{s.category}</Badge>
                    <p className="font-semibold text-sm">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.department}</p>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={`Save ${s.name}`}
                    onClick={(e) => { e.stopPropagation(); toggleSave(s.id); }}
                  >
                    <Bookmark className={`h-4 w-4 ${saved ? "fill-current text-primary" : ""}`} />
                  </Button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && <p className="text-sm text-muted-foreground">No schemes match the selected filters.</p>}
        </div>

        <div className="lg:col-span-2">
          {selected && (
            <Card>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge>{selected.category}</Badge>
                  <Badge variant="secondary">Status: {selected.status} · Verified {selected.verifiedOn}</Badge>
                </div>
                <CardTitle className="text-xl pt-1">{selected.name}</CardTitle>
                <p className="text-xs text-muted-foreground">{selected.department} · {selected.state}</p>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="rounded-lg border p-3.5 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Key Benefits</p>
                  <p>{selected.benefits}</p>
                </div>
                <div className="rounded-lg border p-3.5 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preliminary Eligibility Criteria</p>
                  <p className="text-muted-foreground">{selected.eligibilityCriteria}</p>
                </div>
                <div className="rounded-lg border p-3.5 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                    <FileCheck2 className="h-4 w-4 text-primary" /> Required Documents Checklist
                  </p>
                  <ul className="space-y-1 text-xs">
                    {selected.requiredDocuments.map((d) => (
                      <li key={d} className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> {d}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border p-3.5 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">How to Apply</p>
                  <p className="text-muted-foreground">{selected.applicationProcess}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button asChild>
                    <a href={selected.officialWebsite} target="_blank" rel="noopener noreferrer">
                      Open Official Portal <ExternalLink className="ml-1.5 h-4 w-4" />
                    </a>
                  </Button>
                  <span className="text-xs text-muted-foreground">Source: {selected.officialSource}</span>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
