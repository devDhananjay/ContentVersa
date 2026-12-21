"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { ArrowDownToLine, Check, CircleAlert, FileText, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { assessResume, emptyResumeEntry, filledEntries, RESUME_MAKER_PATH, resumeLines, resumeSkills, resumeText, type Resume, type ResumeEntry } from "@/lib/tools/document-builders";
import { builderColumns, BuilderField, BuilderNavigation, DocumentPreview, panelClass, revealDocumentPreview, TemplatePicker, type BuilderView } from "./workspace";
import { downloadText, printDocument } from "./export";
import { DocumentDownloadActions, takeDocumentDraft, useDocumentDownload } from "./download-access";

const templates = [
  { id: "professional", name: "Professional", description: "Clean navy and white", accent: "#17334e" },
  { id: "executive", name: "Executive", description: "Premium · Ink and brass", accent: "#243047" },
  { id: "editorial", name: "Editorial", description: "Premium · Plum and ivory", accent: "#6b3653" },
  { id: "compact", name: "Compact", description: "Premium · Space-saving", accent: "#21645d" },
] as const;
const initialResume: Resume = {
  name: "", role: "", email: "", phone: "", location: "", portfolio: "", summary: "", skills: "",
  experience: [{ ...emptyResumeEntry }], education: [{ ...emptyResumeEntry }], projects: [],
};
const sampleResume: Resume = {
  name: "Aarav Mehta", role: "Product Designer", email: "aarav@example.com", phone: "",
  location: "Bengaluru, India", portfolio: "", skills: "Product design, Figma, Prototyping, Design systems, User research",
  summary: "Product designer with five years of experience making complex web and mobile workflows easier to use. I work with engineering and research to turn customer feedback into clear, accessible interfaces.",
  experience: [{
    title: "Product Designer", organisation: "Studio North", dates: "2022–Present",
    details: "Redesigned onboarding, improving completion by 24%.\nBuilt a component library used by three product teams.",
  }],
  education: [{ title: "B.Des., Interaction Design", organisation: "School of Design", dates: "2018–2022", details: "" }],
  projects: [],
};

const groups = [
  { key: "experience", label: "Experience", item: "role", fields: ["Job title", "Company", "Dates", "Achievements, one per line"] },
  { key: "projects", label: "Projects", item: "project", fields: ["Project title", "Organisation or link", "Dates", "Outcome, one per line"] },
  { key: "education", label: "Education", item: "qualification", fields: ["Degree or qualification", "Institution", "Dates", "Relevant details"] },
] as const;
const entryKeys = ["title", "organisation", "dates", "details"] as const;
type ResumeDraft = { resume: Resume; template: (typeof templates)[number]["id"]; description: string; targetSkills: string };

function ResumePaper({ preview, template, paperRef }: {
  preview: Resume; template: ResumeDraft["template"]; paperRef?: Ref<HTMLDivElement>;
}) {
  const contact = [preview.email, preview.phone, preview.location, preview.portfolio].filter((value) => value.trim());
  return (
    <div ref={paperRef} className="builder-paper resume-paper" data-template={template}
      style={{ "--ink": templates.find((item) => item.id === template)!.accent } as React.CSSProperties}>
      <header>
        <h2>{preview.name.trim() || "Your name"}</h2>
        {preview.role.trim() && <p className="subtitle">{preview.role}</p>}
        {contact.length > 0 && <p className="resume-contact">{contact.join(" · ")}</p>}
      </header>
      {preview.summary.trim() && <section><h3>Summary</h3><p className="preserve">{preview.summary}</p></section>}
      {resumeSkills(preview.skills).length > 0 && <section><h3>Skills</h3><p>{resumeSkills(preview.skills).join(" · ")}</p></section>}
      {groups.map(({ key, label }) => {
        const entries = filledEntries(preview[key]);
        return entries.length > 0 && <section key={key}><h3>{label}</h3>{entries.map((entry: ResumeEntry, index) =>
          <div key={index} className="entry">
            {entry.title.trim() && <p className="entry-heading">{entry.title}</p>}
            {(entry.organisation.trim() || entry.dates.trim()) && <p className="entry-meta">{[entry.organisation, entry.dates].filter((value) => value.trim()).join(" · ")}</p>}
            {resumeLines(entry.details).length > 0 && <ul>{resumeLines(entry.details).map((line, i) => <li key={i}>{line}</li>)}</ul>}
          </div>)}</section>;
      })}
    </div>
  );
}

export function ResumeMaker() {
  const [resume, setResume] = useState<Resume>(initialResume);
  const [template, setTemplate] = useState<(typeof templates)[number]["id"]>("professional");
  const [view, setView] = useState<BuilderView>("form");
  const [description, setDescription] = useState("");
  const [targetSkills, setTargetSkills] = useState("");
  const download = useDocumentDownload();
  const paper = useRef<HTMLDivElement>(null);
  const result = assessResume(resume, description, targetSkills);
  const text = resumeText(resume);
  const hasDraft = !!text.trim();
  const preview = hasDraft ? resume : sampleResume;

  const field = (key: keyof Omit<Resume, "experience" | "education" | "projects">, label: string, extra?: {type?: string; multiline?: boolean; maxLength?: number; placeholder?: string}) => (
    <BuilderField key={key} label={label} value={resume[key]} onChange={(value) => setResume((current) => ({ ...current, [key]: value }))} {...extra} />
  );

  useEffect(() => {
    const restored = takeDocumentDraft<ResumeDraft>(RESUME_MAKER_PATH);
    if (!restored) return;
    const { data: draft, showPreview } = restored;
    setResume(draft.resume);
    setTemplate(draft.template);
    setDescription(draft.description);
    setTargetSkills(draft.targetSkills);
    if (showPreview) setView("preview");
  }, []);

  return (
    <div data-builder="resume" className="space-y-5 print:hidden">
      <TemplatePicker options={templates} selected={template}
        renderSample={(id) => <ResumePaper preview={sampleResume} template={id} />}
        select={(value) => { setTemplate(value); setView("preview"); revealDocumentPreview(); }} />
      <BuilderNavigation view={view} onChange={setView} review />
      <div className={builderColumns}>
        <div className={`min-w-0 space-y-4 ${view === "form" ? "" : "hidden lg:block"}`}>
          <section className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-semibold"><span className="builder-section-marker" aria-hidden="true" />Contact and profile</h2>
              {!hasDraft && <Button type="button" variant="outline" size="sm" onClick={() => setResume(sampleResume)}>Use sample details</Button>}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {field("name", "Full name")}
              {field("role", "Target job title")}
              {field("email", "Email address", { type: "email" })}
              {field("phone", "Phone number", { type: "tel", maxLength: 40 })}
              {field("location", "City or location")}
              {field("portfolio", "LinkedIn or portfolio")}
            </div>
            {field("summary", "Professional summary", { multiline: true, maxLength: 1200, placeholder: "Describe your experience and what you bring to the role." })}
            {field("skills", "Skills", { multiline: true, maxLength: 1500, placeholder: "Separate skills with commas or new lines." })}
          </section>
          {groups.map(({ key, label, item, fields }) => (
            <section key={key} className={panelClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold"><span className="builder-section-marker" aria-hidden="true" />{label}</h2>
                <Button variant="outline" type="button" size="sm" disabled={resume[key].length >= 8}
                  onClick={() => setResume((current) => ({ ...current, [key]: [...current[key], { ...emptyResumeEntry }] }))}>
                  <Plus className="size-4" /> Add {item}
                </Button>
              </div>
              {resume[key].map((entry, index) => (
                <fieldset key={index} className="grid min-w-0 gap-3 rounded-xl border bg-muted/20 p-3 sm:grid-cols-2">
                  <legend className="px-1 text-xs font-medium text-muted-foreground">{label} {index + 1}</legend>
                  {entryKeys.map((entryKey, fieldIndex) => (
                    <BuilderField key={entryKey} label={fields[fieldIndex]} value={entry[entryKey]} multiline={entryKey === "details"}
                      maxLength={entryKey === "details" ? 1600 : 160}
                      onChange={(value) => setResume((current) => ({
                        ...current, [key]: current[key].map((record, i) => i === index ? { ...record, [entryKey]: value } : record),
                      }))} />
                  ))}
                  <Button variant="ghost" type="button" size="sm" className="justify-self-start"
                    onClick={() => setResume((current) => ({ ...current, [key]: current[key].filter((_, i) => i !== index) }))}>
                    <Trash2 className="size-4" /> Remove {item} {index + 1}
                  </Button>
                </fieldset>
              ))}
            </section>
          ))}
        </div>
        <div className={`min-w-0 space-y-4 ${view === "form" ? "hidden lg:block" : ""}`}>
          <DocumentPreview className={view === "review" ? "hidden lg:block" : ""} paperRef={paper}
            sampleNote={!hasDraft ? "Sample résumé. Enter your details to preview your own document." : undefined}
            renderPaper={(ref) => <ResumePaper preview={preview} template={template} paperRef={ref} />}
            actions={
            <DocumentDownloadActions path={RESUME_MAKER_PATH} draft={{ resume, template, description, targetSkills }}>
              <Button variant="outline" size="sm" disabled={!resume.name.trim() || download.busy} onClick={() => void download.run(() => downloadText(text, "resume.txt"))}>
                <FileText className="size-4" /> Download text
              </Button>
              <Button size="sm" disabled={!resume.name.trim() || download.busy} onClick={() => void download.run(() => {
                if (paper.current) return printDocument(paper.current, resume.name.trim() + " - Resume");
              })}>
                <ArrowDownToLine className="size-4" /> Save as PDF
              </Button>
            </DocumentDownloadActions>
          }>
            <p className="text-xs text-muted-foreground">Choose Save as PDF in your browser’s print dialog. The CV uses selectable text and a single-column reading order.</p>
            {download.error && <p role="alert" className="text-sm text-destructive">{download.error}</p>}
          </DocumentPreview>

          <section id="resume-review" aria-labelledby="resume-review-title" className={`${panelClass} ${view === "review" ? "" : "hidden lg:block"}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="resume-review-title" className="flex items-center gap-2 font-semibold"><ShieldCheck className="size-5" /> ATS readiness</h2>
              <span className="rounded-full bg-muted px-3 py-1 text-sm font-bold tabular-nums">{result.score}/100</span>
            </div>
            <progress className="h-2 w-full accent-primary" aria-label="ATS readiness" max={100} value={result.score} />
            <p className="text-sm text-muted-foreground">A checklist for this CV. Employers’ ATS settings and screening criteria vary.</p>
            <ul className="space-y-2 text-sm">
              {result.checks.map(({ name, passed, tip }) => (
                <li key={name} className="flex items-start gap-2">
                  {passed ? <Check className="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-label="Complete" /> :
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-label="Suggested improvement" />}
                  <div><strong>{name}</strong>{!passed && <p className="text-muted-foreground">{tip}</p>}</div>
                </li>
              ))}
            </ul>
            <div className="min-w-0 space-y-3 break-words border-t pt-4">
              <h3 className="font-semibold">Compare with a job description</h3>
              <BuilderField label="Job description (optional)" value={description} onChange={setDescription} multiline maxLength={8000} />
              <BuilderField label="Specific requirements (optional)" value={targetSkills} onChange={setTargetSkills} placeholder="Comma-separated skills or phrases" multiline maxLength={1200} />
              {result.keywordScore !== null ? <div className="space-y-2 rounded-xl bg-muted/50 p-3 text-sm">
                <p><strong>{result.keywordScore}% keyword match</strong> {targetSkills.trim() ? "for your selected terms" : "for recognised terms in the job description"}.</p>
                {result.matched.length > 0 && <p>Found: {result.matched.join(", ")}</p>}
                {result.missing.length > 0 && <p>Review: {result.missing.join(", ")}. Add relevant terms only if they describe your actual experience.</p>}
              </div> : description.trim() && <p className="text-sm text-muted-foreground">Enter requirements manually to compare terms specific to this role.</p>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
