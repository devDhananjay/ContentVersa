import type { ReactNode } from "react";
import { CheckCircle2, ExternalLink, FileCheck2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SCHEME_BRIEFS } from "@/lib/yojanaverse/scheme-briefs";
import type { GovtScheme } from "@/lib/yojanaverse/schemes";

export function YojanaSchemeDetails({ scheme, advertisement }: {
  scheme: GovtScheme;
  advertisement: ReactNode;
}) {
  const brief = SCHEME_BRIEFS[scheme.id];
  const closed = scheme.status === "Closed";
  return (
    <article id="scheme-details" aria-labelledby="scheme-title" className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge>{scheme.category}</Badge>
            <Badge variant="secondary">Status: {scheme.status}</Badge>
          </div>
          <h1 id="scheme-title" className="pt-1 text-2xl font-semibold tracking-tight">{scheme.name}</h1>
          <p className="text-xs text-muted-foreground">{scheme.department} · {scheme.state}</p>
          <p className="pt-2 leading-relaxed">{brief.overview}</p>
        </CardHeader>
        <CardContent className="space-y-5 leading-relaxed">
          <section>
            <h2 className="font-semibold">{closed ? "Benefits under the original scheme" : "Key Benefits"}</h2>
            <p className="mt-1 text-muted-foreground">{scheme.benefits}</p>
          </section>
          <section>
            <h2 className="font-semibold">{closed ? "Original eligibility criteria" : "Preliminary Eligibility Criteria"}</h2>
            <p className="mt-1 text-muted-foreground">{scheme.eligibilityCriteria}</p>
          </section>
        </CardContent>
      </Card>

      {advertisement}

      <Card>
        <CardContent className="space-y-5 pt-6 leading-relaxed">
          <section>
            <h2 className="font-semibold">{closed ? "What to check now" : "Before you start"}</h2>
            <p className="mt-1 text-muted-foreground">{brief.beforeYouStart}</p>
          </section>
          <section>
            <h2 className="flex items-center gap-1.5 font-semibold">
              <FileCheck2 className="size-4 text-primary" aria-hidden="true" />
              {closed ? "Documents under the original scheme" : "Required Documents Checklist"}
            </h2>
            <ul className="mt-2 space-y-1 text-muted-foreground">
              {scheme.requiredDocuments.map((document) => (
                <li key={document} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  {document}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="font-semibold">{closed ? "Where to check current options" : "How to Apply"}</h2>
            <p className="mt-1 text-muted-foreground">{scheme.applicationProcess}</p>
          </section>
          <section className="border-t pt-4">
            <h2 className="font-semibold">{brief.faq.question}</h2>
            <p className="mt-1 text-muted-foreground">{brief.faq.answer}</p>
          </section>
          <div className="flex flex-wrap items-center gap-3 border-t pt-4">
            <Button asChild>
              <a href={scheme.officialWebsite} target="_blank" rel="noopener noreferrer">
                Open Official Portal <ExternalLink className="ml-1.5 size-4" aria-hidden="true" />
              </a>
            </Button>
            {scheme.officialSource !== scheme.officialWebsite && (
              <a className="text-sm text-muted-foreground underline underline-offset-4" href={scheme.officialSource}>
                Official source
              </a>
            )}
          </div>
        </CardContent>
      </Card>
    </article>
  );
}
