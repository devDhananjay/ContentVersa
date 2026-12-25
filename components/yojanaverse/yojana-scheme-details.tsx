import type { ReactNode } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SCHEME_BRIEFS, type SchemeBrief } from "@/lib/yojanaverse/scheme-briefs";
import { SCHEME_GUIDES } from "@/lib/yojanaverse/scheme-guides";
import type { GovtScheme } from "@/lib/yojanaverse/schemes";

const sectionStyle = "scroll-mt-[calc(var(--site-header-offset)+1rem)] p-5 sm:p-7";
const headingStyle = "text-xl font-semibold tracking-tight";
const copyStyle = "text-muted-foreground";

export function YojanaSchemeDetails({ scheme, advertisement }: {
  scheme: GovtScheme;
  advertisement: ReactNode;
}) {
  const brief: SchemeBrief = SCHEME_BRIEFS[scheme.id];
  const closed = scheme.status === "Closed";
  const howToLabel = scheme.howToLabel ?? (closed ? "Where to check current options" : "How to apply");
  const guide = SCHEME_GUIDES[scheme.id];
  const questions = [brief.faq, ...guide.questions];
  const verifiedDate = new Intl.DateTimeFormat("en-IN", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(scheme.verifiedOn));

  return (
    <article id="scheme-details" aria-labelledby="scheme-title" className="space-y-5 text-[max(1rem,16px)] leading-relaxed">
      <Card className="space-y-4 p-5 sm:p-7">
        <div className="flex flex-wrap gap-2">
          <Badge>{scheme.category}</Badge>
          <Badge variant="secondary">{scheme.status}</Badge>
        </div>
        <h1 id="scheme-title" className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">{scheme.name}</h1>
        <p className="text-[max(0.875rem,14px)] text-muted-foreground">{scheme.department} · {scheme.state}</p>
        <p className="max-w-[75ch]">{brief.overview}</p>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="h-auto min-h-11 whitespace-normal py-2 text-[max(0.875rem,14px)]">
            <a href={brief.applyUrl ?? scheme.officialWebsite} target="_blank" rel="noopener noreferrer">
              {brief.applyUrl ? "Apply on the official portal" : "Open official portal"}
              <ExternalLink className="ml-2 size-4 shrink-0" aria-hidden="true" />
            </a>
          </Button>
          {brief.assistedApplyUrl && (
            <Button asChild variant="outline" className="min-h-11 text-[max(0.875rem,14px)]">
              <a href={brief.assistedApplyUrl} target="_blank" rel="noopener noreferrer">Assisted application</a>
            </Button>
          )}
          {brief.statusUrl && (
            <Button asChild variant="outline" className="min-h-11 text-[max(0.875rem,14px)]">
              <a href={brief.statusUrl} target="_blank" rel="noopener noreferrer">Check application status</a>
            </Button>
          )}
        </div>
      </Card>

      <nav aria-label="On this page" className="flex flex-wrap gap-x-5 gap-y-2 px-1">
        <a href="#benefits" className="underline-offset-4 hover:underline">Benefits</a>
        <a href="#eligibility" className="underline-offset-4 hover:underline">Eligibility</a>
        <a href="#documents" className="underline-offset-4 hover:underline">Documents</a>
        <a href="#application" className="underline-offset-4 hover:underline">{howToLabel}</a>
        <a href="#follow-up" className="underline-offset-4 hover:underline">Status and follow-up</a>
        <a href="#questions" className="underline-offset-4 hover:underline">FAQs</a>
      </nav>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-5">
          <Card className={sectionStyle} id="benefits">
            <h2 className={headingStyle}>{closed ? "Benefits under the original scheme" : "Benefits"}</h2>
            <p className={`mt-2 max-w-[75ch] ${copyStyle}`}>{scheme.benefits}</p>
            <p className={`mt-2 max-w-[75ch] ${copyStyle}`}>{guide.benefitDetails}</p>
          </Card>
          <Card className={sectionStyle} id="eligibility">
            <h2 className={headingStyle}>{closed ? "Original eligibility criteria" : "Who is eligible"}</h2>
            <p className={`mt-2 max-w-[75ch] ${copyStyle}`}>{scheme.eligibilityCriteria}</p>
            <h3 className="mt-4 font-semibold">Eligibility checks</h3>
            <ul className={`mt-2 list-disc space-y-1 pl-5 ${copyStyle}`}>
              {guide.eligibilityChecks.map((check) => <li key={check}>{check}</li>)}
            </ul>
            {brief.exclusions && (
              <>
                <h3 className="mt-4 font-semibold">When you cannot apply</h3>
                <ul className={`mt-2 list-disc space-y-1 pl-5 ${copyStyle}`}>
                  {brief.exclusions.map((exclusion) => <li key={exclusion}>{exclusion}</li>)}
                </ul>
              </>
            )}
          </Card>
        </div>

        <Card className={`self-start ${sectionStyle}`} id="documents">
          <h2 className={headingStyle}>{closed ? "Documents under the original scheme" : "Documents checklist"}</h2>
          <ul className={`mt-3 space-y-2 ${copyStyle}`}>
            {scheme.requiredDocuments.map((document) => (
              <li key={document} className="flex items-start gap-2">
                <CheckCircle2 className="mt-1 size-4 shrink-0 text-emerald-600" aria-hidden="true" />
                {document}
              </li>
            ))}
          </ul>
          <h3 className="mt-4 border-t pt-4 font-semibold">{closed ? "What to check now" : "Before you start"}</h3>
          <p className={`mt-1 ${copyStyle}`}>{brief.beforeYouStart}</p>
        </Card>
      </div>

      <Card className={sectionStyle} id="application">
        <h2 className={headingStyle}>{howToLabel}</h2>
        <ol className={`mt-3 max-w-[85ch] list-decimal space-y-2 pl-6 marker:font-semibold marker:text-foreground ${copyStyle}`}>
          {scheme.applicationSteps.map((step) => <li key={step} className="pl-1">{step}</li>)}
        </ol>
        <section id="follow-up" className="mt-5 scroll-mt-[calc(var(--site-header-offset)+1rem)] border-t pt-4">
          <h3 className="font-semibold">Status and follow-up</h3>
          <p className={`mt-2 max-w-[85ch] ${copyStyle}`}>{guide.followUp}</p>
        </section>
      </Card>

      <Card className={sectionStyle} id="questions">
        <h2 className={headingStyle}>Frequently asked questions</h2>
        <dl className="mt-3 grid gap-x-8 gap-y-4 md:grid-cols-2">
          {questions.map(({ question, answer, source }) => (
            <div key={question}>
              <dt className="font-semibold">{question}</dt>
              <dd className={`mt-1 max-w-[72ch] ${copyStyle}`}>
                {answer}
                {source && <a className="mt-1 block underline underline-offset-4" href={source.href}>{source.label}</a>}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 flex flex-wrap gap-x-4 gap-y-1 border-t pt-4 text-[max(0.875rem,14px)] text-muted-foreground">
          <a className="underline underline-offset-4" href={scheme.officialSource}>Official source</a>
          <span>Last verified <time dateTime={scheme.verifiedOn}>{verifiedDate}</time></span>
        </p>
      </Card>

      {advertisement}
    </article>
  );
}
