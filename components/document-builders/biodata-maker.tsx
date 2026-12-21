"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownToLine, Camera, ChevronDown, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BIODATA_PATH } from "@/lib/tools/document-builders";
import { builderColumns, BuilderField, BuilderNavigation, DocumentPreview, panelClass, TemplatePicker, type BuilderView } from "./workspace";
import { printDocument } from "./export";
import { DocumentDownloadActions, takeDocumentDraft, useDocumentDownload } from "./download-access";

const ganeshArt = "/document-builders/ganesh-emblem.webp";
const templates = [
  { id: "classic", name: "Ivory Classic", description: "Minimal ivory", accent: "#584539" },
  { id: "heritage", name: "Royal Ganesh", description: "Premium · Maroon & gold", accent: "#742c37", image: ganeshArt },
  { id: "botanical", name: "Jade Garden", description: "Premium · Jade leaves", accent: "#23574b" },
  { id: "rose", name: "Rose Damask", description: "Premium · Blush & plum", accent: "#862f59" },
  { id: "midnight", name: "Midnight Jewel", description: "Premium · Indigo & gold", accent: "#35264f" },
] as const;

type BiodataTemplate = (typeof templates)[number]["id"];
const sections = [
  { title: "Personal details", open: true, fields: [
    { key: "name", label: "Full name" },
    { key: "birth", label: "Date of birth", type: "date" },
    { key: "height", label: "Height", placeholder: "e.g. 165 cm" },
    { key: "location", label: "Current city and state" },
    { key: "maritalStatus", label: "Marital status" },
    { key: "motherTongue", label: "Mother tongue" },
    { key: "languages", label: "Languages spoken" },
    { key: "interests", label: "Interests" },
    { key: "diet", label: "Dietary preferences" },
  ] },
  { title: "Education and career", open: true, fields: [
    { key: "education", label: "Highest qualification" },
    { key: "institution", label: "College or university" },
    { key: "profession", label: "Occupation" },
    { key: "workplace", label: "Employer or business" },
    { key: "workCity", label: "Work location" },
    { key: "income", label: "Annual income (optional)", printLabel: "Annual income" },
  ] },
  { title: "Family details", fields: [
    { key: "fatherName", label: "Father’s name" },
    { key: "fatherWork", label: "Father’s occupation" },
    { key: "motherName", label: "Mother’s name" },
    { key: "motherWork", label: "Mother’s occupation" },
    { key: "siblings", label: "Siblings", placeholder: "e.g. One older sister" },
    { key: "familyType", label: "Family type", placeholder: "e.g. Joint or nuclear" },
    { key: "nativePlace", label: "Native place" },
    { key: "family", label: "Family introduction", multiline: true },
  ] },
  { title: "Traditions and horoscope", fields: [
    { key: "religion", label: "Religion" },
    { key: "community", label: "Community or traditions" },
    { key: "birthplace", label: "Place of birth" },
    { key: "birthtime", label: "Time of birth", type: "time" },
    { key: "gotra", label: "Gotra" },
    { key: "rashi", label: "Rashi", placeholder: "Moon sign, if known" },
    { key: "nakshatra", label: "Nakshatra" },
    { key: "manglik", label: "Manglik status" },
  ] },
  { title: "About and contact", fields: [
    { key: "about", label: "About you", multiline: true },
    { key: "preferences", label: "Partner preferences", multiline: true },
    { key: "contactName", label: "Contact person" },
    { key: "contact", label: "Contact phone", type: "tel" },
    { key: "contactEmail", label: "Contact email", type: "email" },
  ] },
] as const;

type FieldKey = (typeof sections)[number]["fields"][number]["key"];
type Biodata = Partial<Record<FieldKey, string>>;
type BiodataDraft = { data: Biodata; template: BiodataTemplate; photo: string };
const sample: Biodata = {
  name: "Ananya Mehta", birth: "1996-07-12", height: "165 cm", location: "Pune, Maharashtra",
  motherTongue: "Marathi", languages: "Hindi, Marathi, English", interests: "Reading, hiking and cooking",
  education: "MBA, Marketing", profession: "Brand strategist",
  siblings: "One younger brother", nativePlace: "Pune",
  family: "A close-knit family that enjoys travelling together.",
  about: "I enjoy building brands, exploring new places and spending weekends with family.",
};

function showValue(key: FieldKey, value: string) {
  if (key !== "birth" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(value + "T00:00:00Z");
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" }).format(date) : value;
}

async function resizePhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) {
    throw new Error("Choose a JPG, PNG or WebP photo under 8 MB.");
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Photo preview could not open");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function BiodataMaker() {
  const [data, setData] = useState<Biodata>({});
  const [template, setTemplate] = useState<BiodataTemplate>("heritage");
  const [view, setView] = useState<BuilderView>("form");
  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState("");
  const download = useDocumentDownload();
  const paper = useRef<HTMLDivElement>(null);
  const uploadVersion = useRef(0);

  useEffect(() => {
    const draft = takeDocumentDraft<BiodataDraft>(BIODATA_PATH);
    if (!draft) return;
    setData(draft.data);
    if (templates.some((option) => option.id === draft.template)) setTemplate(draft.template);
    if (/^data:image\/jpeg;base64,[\w+/=]+$/.test(draft.photo)) setPhoto(draft.photo);
    setView("preview");
  }, []);

  async function upload(file?: File) {
    if (!file) return;
    const version = ++uploadVersion.current;
    setPhotoError("");
    try {
      const resized = await resizePhoto(file);
      if (version === uploadVersion.current) setPhoto(resized);
    } catch (failure) {
      if (version === uploadVersion.current) setPhotoError(failure instanceof Error ? failure.message : "Could not open that photo.");
    }
  }

  const hasName = !!data.name?.trim();

  return (
    <div className="space-y-5 print:hidden">
      <TemplatePicker gallery="biodata" options={templates} selected={template} select={(value) => { setTemplate(value); setView("preview"); }} />
      <BuilderNavigation view={view} onChange={setView} />
      <div className={builderColumns}>
        <div className={`min-w-0 space-y-4 ${view === "form" ? "" : "hidden lg:block"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setData((current) => ({ ...sample, ...current }))}>Try sample biodata</Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => { uploadVersion.current++; setData({}); setPhoto(""); setPhotoError(""); }}>Clear details</Button>
          </div>
          <section className={panelClass}>
            <h2 className="flex gap-2 font-semibold"><Camera className="size-5" /> Profile photo</h2>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border px-3 text-sm font-medium hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
                <span>{photo ? "Replace photo" : "Choose a photo (optional)"}</span>
                <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ""; }} />
              </label>
              {photo && <Button type="button" variant="ghost" size="sm" onClick={() => { uploadVersion.current++; setPhoto(""); }}>Remove photo</Button>}
            </div>
            {photoError && <p role="alert" className="text-sm text-destructive">{photoError}</p>}
          </section>
          {sections.map((section) => (
            <details key={section.title} open={"open" in section} className={`group ${panelClass}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden">
                {section.title}
                <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="grid gap-3 sm:grid-cols-2">
                {section.fields.map((field) => (
                  <BuilderField key={field.key} label={field.label} value={data[field.key] ?? ""}
                    type={"type" in field ? field.type : undefined}
                    placeholder={"placeholder" in field ? field.placeholder : undefined}
                    multiline={"multiline" in field && field.multiline}
                    maxLength={"multiline" in field ? 1200 : 160}
                    onChange={(value) => setData((current) => ({ ...current, [field.key]: value }))} />
                ))}
              </div>
            </details>
          ))}
          <section className={panelClass}>
            <h2 className="flex gap-2 font-semibold"><Heart className="size-5" /> Before you share</h2>
            <p className="text-sm text-muted-foreground">Include only what you are comfortable sharing. City and a contact person are usually enough. Leave Aadhaar, exact home address and financial account details out of your biodata.</p>
            <p className="text-sm text-muted-foreground">{(data.contact?.trim() || data.contactEmail?.trim()) ? "Check that your contact person has agreed to share these details." : "Add a contact person or preferred way for a family to reach you."}</p>
          </section>
        </div>
        <DocumentPreview className={view === "preview" ? "" : "hidden lg:block"} actions={
          <DocumentDownloadActions path={BIODATA_PATH} draft={{ data, template, photo }}>
            <Button type="button" size="sm" disabled={!hasName || download.busy} onClick={() => void download.run(() => {
              if (paper.current && data.name) return printDocument(paper.current, data.name.trim() + " - Marriage Biodata");
            })}>
              <ArrowDownToLine className="size-4" /> Save as PDF
            </Button>
          </DocumentDownloadActions>
        }>
          <div ref={paper} className="builder-paper biodata-paper rounded-xl shadow-sm" data-template={template}
            style={{ "--ink": templates.find((item) => item.id === template)!.accent } as React.CSSProperties}>
            <header className="personal-header">
              {template === "heritage" && (
                // eslint-disable-next-line @next/next/no-img-element -- local artwork also used by the print clone
                <img src={ganeshArt} width={72} height={72} className="ganesh-emblem" alt="Lord Ganesha" />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element -- private local data URL */}
              {photo && <img src={photo} className="portrait" alt="Profile photo" />}
              <p className="biodata-kicker">Marriage biodata</p>
              <h2>{data.name?.trim() || "Your name"}</h2>
              {data.location?.trim() && <p>{data.location}</p>}
            </header>
            {sections.map((section) => {
              const filled = section.fields.filter((field) => field.key !== "name" && field.key !== "location" && data[field.key]?.trim());
              return filled.length > 0 && <section key={section.title}><h3>{section.title}</h3><dl className="facts">
                {filled.map((field) => <div key={field.key} style={"multiline" in field ? { gridColumn: "1 / -1" } : undefined}>
                  <dt>{"printLabel" in field ? field.printLabel : field.label}</dt><dd>{showValue(field.key, data[field.key]!)}</dd>
                </div>)}
              </dl></section>;
            })}
            {!hasName && <p className="preview-note">Add your name and the details you want to share.</p>}
          </div>
          <p className="text-xs text-muted-foreground">Only filled fields appear in the PDF. Choose Save as PDF in your browser’s print dialog.</p>
          {download.error && <p role="alert" className="text-sm text-destructive">{download.error}</p>}
        </DocumentPreview>
      </div>
    </div>
  );
}
