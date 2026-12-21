"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import { ArrowDownToLine, ChevronDown, Heart, ImagePlus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BIODATA_PATH } from "@/lib/tools/document-builders";
import { builderColumns, BuilderField, BuilderNavigation, DocumentPreview, panelClass, revealDocumentPreview, TemplatePicker, type BuilderView } from "./workspace";
import { printDocument } from "./export";
import { DocumentDownloadActions, takeDocumentDraft, useDocumentDownload } from "./download-access";

const ganeshArt = "/document-builders/ganesh-emblem.webp";
const samplePhoto = "/document-builders/biodata-sample-portrait.webp";
const templates = [
  { id: "classic", name: "Ivory Classic", description: "Minimal ivory", accent: "#584539" },
  { id: "heritage", name: "Royal Ganesh", description: "Premium · Maroon & gold", accent: "#742c37" },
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
  education: "MBA, Marketing", profession: "Brand strategist", workplace: "Design and communications studio",
  birthplace: "Pune, Maharashtra", birthtime: "09:20", rashi: "Karka",
  fatherName: "Rajiv Mehta", motherName: "Neeta Mehta",
  siblings: "One younger brother", nativePlace: "Pune",
  family: "A close-knit family that enjoys travelling together.",
  contactName: "Neeta Mehta", contactEmail: "family@example.com",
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
    try {
      await image.decode();
    } catch {
      throw new Error("Could not read this photo. Choose another JPG, PNG or WebP.");
    }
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

function BiodataPaper({ data, photo, template, paperRef, showEmpty = false }: {
  data: Biodata; photo: string; template: BiodataTemplate; paperRef?: Ref<HTMLDivElement>; showEmpty?: boolean;
}) {
  return (
    <div ref={paperRef} className="builder-paper biodata-paper rounded-xl shadow-sm" data-template={template}
      style={{ "--ink": templates.find((item) => item.id === template)!.accent } as React.CSSProperties}>
      <header className="personal-header">
        {template === "heritage" && (
          // eslint-disable-next-line @next/next/no-img-element -- local artwork also used by the print clone
          <img src={ganeshArt} width={72} height={72} className="ganesh-emblem" alt="Lord Ganesha" />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element -- local sample asset or private data URL */}
        {photo && <img src={photo} className="portrait" alt="Profile photo" />}
        <div className="biodata-identification">
          <p className="biodata-kicker">Marriage biodata</p>
          <h2>{data.name?.trim() || "Your name"}</h2>
          {data.location?.trim() && <p>{data.location}</p>}
        </div>
      </header>
      {sections.map((section) => {
        const fields = section.fields.filter(({ key }) => key !== "name" && key !== "location");
        const filled = fields.some(({ key }) => data[key]?.trim());
        if (!showEmpty && !filled) return null;
        return (
          <section key={section.title} className={filled ? undefined : "biodata-empty"}>
            <h3>{section.title}</h3>
            <dl className="facts">
              {fields.map((field) => {
                const value = data[field.key]?.trim();
                if (!value && !showEmpty) return null;
                return (
                  <div key={field.key} className={`${"multiline" in field ? "fact-prose" : ""} ${value ? "" : "biodata-empty"}`}>
                    <dt>{"printLabel" in field ? field.printLabel : field.label}</dt>
                    <dd>{value ? showValue(field.key, value) : "—"}</dd>
                  </div>
                );
              })}
            </dl>
          </section>
        );
      })}
    </div>
  );
}

export function BiodataMaker() {
  const [data, setData] = useState<Biodata>({});
  const [template, setTemplate] = useState<BiodataTemplate>("heritage");
  const [view, setView] = useState<BuilderView>("preview");
  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState("");
  const download = useDocumentDownload();
  const paper = useRef<HTMLDivElement>(null);
  const uploadVersion = useRef(0);

  useEffect(() => {
    const restored = takeDocumentDraft<BiodataDraft>(BIODATA_PATH);
    if (!restored) return;
    const { data: draft, showPreview } = restored;
    setData(draft.data);
    if (templates.some((option) => option.id === draft.template)) setTemplate(draft.template);
    if (/^data:image\/jpeg;base64,[\w+/=]+$/.test(draft.photo)) setPhoto(draft.photo);
    setView(showPreview ? "preview" : "form");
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
  const showSample = !photo && !Object.values(data).some((value) => value.trim());

  return (
    <div data-builder="biodata" className="space-y-5 print:hidden">
      <TemplatePicker options={templates} selected={template}
        renderSample={(id) => <BiodataPaper data={sample} photo={samplePhoto} template={id} />}
        select={(value) => { setTemplate(value); setView("preview"); revealDocumentPreview(); }} />
      <BuilderNavigation view={view} onChange={setView} editTarget="biodata-details" />
      <div className={builderColumns}>
        <div id="biodata-details" className="order-2 min-w-0 scroll-mt-[calc(var(--site-header-offset,72px)+60px)] space-y-4 lg:order-1">
          <section className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="builder-icon size-4" /> Edit your biodata</h2>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setData((current) => ({ ...sample, ...current }))}>Try sample biodata</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => { uploadVersion.current++; setData({}); setPhoto(""); setPhotoError(""); }}>Clear details</Button>
              </div>
            </div>
            <label className="builder-upload flex cursor-pointer items-center gap-3.5 rounded-xl border border-dashed p-3.5 transition-colors focus-within:ring-2 focus-within:ring-ring"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => { event.preventDefault(); void upload(event.dataTransfer.files[0]); }}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- local photo preview from the file input
                <img src={photo} width={48} height={60} className="h-[60px] w-12 shrink-0 rounded-md object-cover" alt="" />
              ) : <ImagePlus className="builder-icon size-9 shrink-0 rounded-lg bg-card p-2" aria-hidden="true" />}
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{photo ? "Replace profile photo" : "Choose a photo (optional)"}</span>
                <span className="block text-xs text-muted-foreground">Drop a JPG, PNG or WebP here, up to 8 MB.</span>
              </span>
              <input type="file" className="sr-only" aria-label={photo ? "Replace profile photo" : "Choose a photo (optional)"} accept="image/jpeg,image/png,image/webp"
                onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = ""; }} />
            </label>
              {photo && <Button type="button" variant="ghost" size="sm" onClick={() => {
                uploadVersion.current++;
                setPhoto("");
                setPhotoError("");
              }}>Remove photo</Button>}
            {photoError && <p role="alert" className="text-sm text-destructive">{photoError}</p>}
          </section>
          {sections.map((section) => (
            <details key={section.title} open={"open" in section} className={`builder-section group ${panelClass}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2"><span className="builder-section-marker" aria-hidden="true" />{section.title}</span>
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
        <DocumentPreview className="order-1 lg:order-2 lg:sticky lg:top-[calc(var(--site-header-offset,72px)+0.75rem)]" paperRef={paper}
          sampleNote={showSample ? "Sample biodata. Enter your details to preview your own document." : undefined}
          renderPaper={(ref) => <BiodataPaper data={showSample ? sample : data} photo={showSample ? samplePhoto : photo} template={template} paperRef={ref} showEmpty={!showSample} />}
          actions={
          <DocumentDownloadActions path={BIODATA_PATH} draft={{ data, template, photo }}>
            <Button type="button" size="sm" disabled={!hasName || download.busy} onClick={() => void download.run(() => {
              if (paper.current && data.name) return printDocument(paper.current, data.name.trim() + " - Marriage Biodata");
            })}>
              <ArrowDownToLine className="size-4" /> Save as PDF
            </Button>
          </DocumentDownloadActions>
        }>
          <p className="text-xs text-muted-foreground">Only filled fields appear in the PDF. Choose Save as PDF in your browser’s print dialog.</p>
          {download.error && <p role="alert" className="text-sm text-destructive">{download.error}</p>}
        </DocumentPreview>
      </div>
    </div>
  );
}
