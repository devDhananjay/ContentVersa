import { CheckCircle2, ExternalLink, FileCheck2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { GovtScheme } from "@/lib/yojanaverse/schemes";

export function YojanaSchemeDetails({ scheme }: { scheme: GovtScheme }) {
  return (
    <Card id="scheme-details">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge>{scheme.category}</Badge>
          <Badge variant="secondary">Status: {scheme.status} · Verified {scheme.verifiedOn}</Badge>
        </div>
        <h1 className="pt-1 text-2xl font-semibold tracking-tight">{scheme.name}</h1>
        <p className="text-xs text-muted-foreground">{scheme.department} · {scheme.state}</p>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <div className="rounded-lg border p-3.5 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Key Benefits</p>
          <p>{scheme.benefits}</p>
        </div>
        <div className="rounded-lg border p-3.5 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Preliminary Eligibility Criteria</p>
          <p className="text-muted-foreground">{scheme.eligibilityCriteria}</p>
        </div>
        <div className="rounded-lg border p-3.5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
            <FileCheck2 className="h-4 w-4 text-primary" /> Required Documents Checklist
          </p>
          <ul className="space-y-1 text-xs">
            {scheme.requiredDocuments.map((d) => (
              <li key={d} className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> {d}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border p-3.5 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">How to Apply</p>
          <p className="text-muted-foreground">{scheme.applicationProcess}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button asChild>
            <a href={scheme.officialWebsite} target="_blank" rel="noopener noreferrer">
              Open Official Portal <ExternalLink className="ml-1.5 h-4 w-4" />
            </a>
          </Button>
          <span className="text-xs text-muted-foreground">Source: {scheme.officialSource}</span>
        </div>
      </CardContent>
    </Card>
  );
}
