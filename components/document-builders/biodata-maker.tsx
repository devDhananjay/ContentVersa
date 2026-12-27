"use client";

import { useEffect, useRef, useState, type FormEvent, type Ref } from "react";
import { ArrowDownToLine, BookOpen, BriefcaseBusiness, Building2, CalendarDays, ChevronDown, Clock, GraduationCap, Heart, ImagePlus, Languages, Mail, MapPin, MessageSquareText, Phone, Ruler, Sparkles, UserRound, UsersRound, Utensils, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/components/auth/use-session";
import type { BiodataDraft, SavedBiodata } from "@/lib/tools/biodata-draft";
import { biodataFieldLimit, biodataToday, validateBiodataField } from "@/lib/tools/biodata-form";
import { BIODATA_TEMPLATES as templates, type BiodataTemplate } from "@/lib/tools/biodata-templates";
import { BIODATA_PATH } from "@/lib/tools/document-builders";
import { builderColumns, BuilderField, BuilderNavigation, DocumentPreview, panelClass, revealDocumentPreview, TemplatePicker, type BuilderView } from "./workspace";
import { printDocument } from "./export";
import { DocumentDownloadActions, takeDocumentDraft, useDocumentDownload } from "./download-access";

const ganeshArt = "/document-builders/ganesh-emblem.webp";
const samplePhoto = "/document-builders/biodata-sample-portrait.webp";
const languages = ["Hindi", "English", "Marathi", "Gujarati", "Bengali", "Punjabi", "Tamil", "Telugu", "Kannada", "Malayalam", "Odia", "Assamese", "Urdu", "Konkani", "Sindhi", "Sanskrit"];
const cities = ["Ahmedabad, Gujarat", "Bengaluru, Karnataka", "Chandigarh", "Chennai, Tamil Nadu", "Delhi", "Hyderabad, Telangana", "Indore, Madhya Pradesh", "Jaipur, Rajasthan", "Kochi, Kerala", "Kolkata, West Bengal", "Lucknow, Uttar Pradesh", "Mumbai, Maharashtra", "Nagpur, Maharashtra", "Patna, Bihar", "Pune, Maharashtra", "Surat, Gujarat"];
const occupations = ["Business owner", "Consultant", "Doctor", "Engineer", "Freelancer", "Government employee", "Healthcare professional", "Lawyer", "Researcher", "Software engineer", "Student", "Teacher"];

const sections = [
  { title: "Personal details", open: true, fields: [
    { key: "name", icon: UserRound, autoComplete: "name", label: "Full name" },
    { key: "birth", icon: CalendarDays, autoComplete: "bday", label: "Date of birth", type: "date" },
    { key: "height", icon: Ruler, suggestions: ["150 cm", "155 cm", "160 cm", "165 cm", "170 cm", "175 cm", "180 cm", "185 cm", "190 cm"], label: "Height", placeholder: "e.g. 165 cm" },
    { key: "location", icon: MapPin, suggestions: cities, label: "Current city and state" },
    { key: "maritalStatus", icon: Heart, suggestions: ["Never married", "Divorced", "Widowed", "Prefer not to say"], label: "Marital status" },
    { key: "motherTongue", icon: Languages, suggestions: languages, label: "Mother tongue" },
    { key: "languages", icon: Languages, suggestions: ["Hindi, English", "Hindi, Marathi, English", "Gujarati, Hindi, English", "Tamil, English", "Telugu, English", "Bengali, English"], label: "Languages spoken" },
    { key: "interests", icon: Sparkles, suggestions: ["Reading", "Music", "Travel", "Cooking", "Fitness", "Gardening", "Photography"], label: "Interests" },
    { key: "diet", icon: Utensils, suggestions: ["Vegetarian", "Eggetarian", "Vegan", "Jain vegetarian", "Non-vegetarian", "No preference"], label: "Dietary preferences" },
  ] },
  { title: "Education and career", open: true, fields: [
    { key: "education", icon: GraduationCap, suggestions: ["High school", "Diploma", "Bachelor’s degree", "Master’s degree", "MBA", "MBBS", "PhD", "Professional qualification"], label: "Highest qualification" },
    { key: "institution", icon: Building2, label: "College or university" },
    { key: "profession", icon: BriefcaseBusiness, suggestions: occupations, label: "Occupation" },
    { key: "workplace", icon: Building2, label: "Employer or business" },
    { key: "workCity", icon: MapPin, suggestions: cities, label: "Work location" },
    { key: "income", icon: Wallet, label: "Annual income (optional)", printLabel: "Annual income" },
  ] },
  { title: "Family details", fields: [
    { key: "fatherName", icon: UserRound, label: "Father’s name" },
    { key: "fatherWork", icon: BriefcaseBusiness, suggestions: occupations, label: "Father’s occupation" },
    { key: "motherName", icon: UserRound, label: "Mother’s name" },
    { key: "motherWork", icon: BriefcaseBusiness, suggestions: occupations, label: "Mother’s occupation" },
    { key: "siblings", icon: UsersRound, suggestions: ["No siblings", "One brother", "One sister", "One brother and one sister", "Two brothers", "Two sisters"], label: "Siblings", placeholder: "e.g. One older sister" },
    { key: "familyType", icon: UsersRound, suggestions: ["Joint family", "Nuclear family", "Extended family"], label: "Family type", placeholder: "e.g. Joint or nuclear" },
    { key: "nativePlace", icon: MapPin, suggestions: cities, label: "Native place" },
    { key: "family", icon: MessageSquareText, label: "Family introduction", multiline: true },
  ] },
  { title: "Traditions and horoscope", fields: [
    { key: "religion", icon: BookOpen, suggestions: ["Buddhist", "Christian", "Hindu", "Jain", "Jewish", "Muslim", "Parsi / Zoroastrian", "Sikh", "No religion", "Prefer not to say"], label: "Religion" },
    { key: "community", icon: UsersRound, label: "Community or traditions" },
    { key: "birthplace", icon: MapPin, suggestions: cities, label: "Place of birth" },
    { key: "birthtime", icon: Clock, label: "Time of birth", type: "time" },
    { key: "gotra", icon: BookOpen, label: "Gotra" },
    { key: "rashi", icon: Sparkles, suggestions: ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena"], label: "Rashi", placeholder: "Moon sign, if known" },
    { key: "nakshatra", icon: Sparkles, suggestions: ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"], label: "Nakshatra" },
    { key: "manglik", icon: Sparkles, suggestions: ["Manglik", "Non-Manglik", "Anshik Manglik", "Not sure"], label: "Manglik status" },
  ] },
  { title: "About and contact", fields: [
    { key: "about", icon: MessageSquareText, label: "About you", multiline: true },
    { key: "preferences", icon: Heart, label: "Partner preferences", multiline: true },
    { key: "contactName", icon: UserRound, label: "Contact person" },
    { key: "contact", icon: Phone, autoComplete: "tel", label: "Contact phone", type: "tel" },
    { key: "contactEmail", icon: Mail, autoComplete: "email", label: "Contact email", type: "email" },
  ] },
] as const;

type FieldKey = (typeof sections)[number]["fields"][number]["key"];
type Biodata = Partial<Record<FieldKey, string>>;
const formId = "biodata-details";
type BiodataField = (typeof sections)[number]["fields"][number];
const fields = sections.flatMap<BiodataField>(({ fields }) => [...fields]);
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
        {photo && (
          <div className="biodata-photo-frame">
            {/* eslint-disable-next-line @next/next/no-img-element -- local sample asset or private data URL */}
            <img src={photo} className="portrait" alt="Profile photo" />
          </div>
        )}
        <div className="biodata-identification">
          {template === "heritage" && (
            // eslint-disable-next-line @next/next/no-img-element -- local artwork also used by the print clone
            <img src={ganeshArt} width={72} height={72} className="ganesh-emblem" alt="Lord Ganesha" />
          )}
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
  const { user } = useSession();
  const accountId = user && user.role !== "GUEST" && user.sub !== "demo" ? user.sub : null;
  const [data, setData] = useState<Biodata>({});
  const [template, setTemplate] = useState<BiodataTemplate>("heritage");
  const [view, setView] = useState<BuilderView>("preview");
  const [photo, setPhoto] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [touched, setTouched] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [invalidInputs, setInvalidInputs] = useState<Partial<Record<FieldKey, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState<SavedBiodata | null>(null);
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountMessage, setAccountMessage] = useState("");
  const download = useDocumentDownload();
  const paper = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const uploadVersion = useRef(0);
  const edits = useRef(0);
  const previousAccount = useRef<string | null>(null);

  useEffect(() => {
    const restored = takeDocumentDraft<BiodataDraft>(BIODATA_PATH);
    if (!restored) return;
    edits.current++;
    const { data: draft, showPreview } = restored;
    setData(draft.data);
    if (templates.some((option) => option.id === draft.template)) setTemplate(draft.template);
    if (/^data:image\/jpeg;base64,[\w+/=]+$/.test(draft.photo)) setPhoto(draft.photo);
    setView(showPreview ? "preview" : "form");
  }, []);

  useEffect(() => {
    if (previousAccount.current && previousAccount.current !== accountId) {
      uploadVersion.current++;
      edits.current = 0;
      setData({});
      setPhoto("");
      setPhotoError("");
      setTemplate("heritage");
      setTouched({});
      setInvalidInputs({});
      setSubmitted(false);
    }
    previousAccount.current = accountId;
    setSaved(null);
    setAccountMessage("");
    setAccountBusy(Boolean(accountId));
    if (!accountId) return;
    const cancellation = new AbortController();
    void fetch("/api/shaadiverse/biodata", { cache: "no-store", signal: cancellation.signal }).then(async (response) => {
      if (!response.ok) throw new Error();
      const { saved } = await response.json() as { saved: SavedBiodata | null };
      if (cancellation.signal.aborted) return;
      setSaved(saved);
      if (saved && edits.current === 0) {
        setData(saved.draft.data);
        setTemplate(saved.draft.template);
        setPhoto(saved.draft.photo);
      }
    }).catch(() => {
      if (!cancellation.signal.aborted) setAccountMessage("Could not load your saved biodata.");
    }).finally(() => {
      if (!cancellation.signal.aborted) setAccountBusy(false);
    });
    return () => cancellation.abort();
  }, [accountId]);

  useEffect(() => {
    const syncView = () => {
      if (window.location.hash === `#${formId}`) setView("form");
      if (window.location.hash === "#document-preview") setView("preview");
    };
    syncView();
    window.addEventListener("hashchange", syncView);
    return () => window.removeEventListener("hashchange", syncView);
  }, []);

  async function upload(file?: File) {
    if (!file) return;
    edits.current++;
    const version = ++uploadVersion.current;
    setPhotoError("");
    try {
      const resized = await resizePhoto(file);
      if (version === uploadVersion.current) setPhoto(resized);
    } catch (failure) {
      if (version === uploadVersion.current) setPhotoError(failure instanceof Error ? failure.message : "Could not open that photo.");
    }
  }

  const showSample = !photo && !Object.values(data).some((value) => value.trim());
  const templateName = templates.find(({ id }) => id === template)?.name;
  const today = biodataToday();
  function fieldError(field: BiodataField, badInput = invalidInputs[field.key]) {
    if (badInput) return field.key === "birthtime" ? "Enter a valid time of birth." : "Enter a valid date of birth.";
    return validateBiodataField(field.key, data[field.key] ?? "", { multiline: "multiline" in field, today });
  }

  function validateForm(form: HTMLFormElement) {
    const badInputs = { ...invalidInputs };
    for (const key of ["birth", "birthtime"] as const) {
      const input = form.elements.namedItem(key);
      if (input instanceof HTMLInputElement) badInputs[key] = input.validity.badInput;
    }
    const invalid = fields.find((field) => fieldError(field, badInputs[field.key]));
    setInvalidInputs(badInputs);
    setSubmitted(true);
    if (invalid) {
      setView("form");
      const wrapper = form.querySelector(`[data-builder-field="${invalid.key}"]`);
      const section = wrapper?.closest("details");
      if (section) section.open = true;
      window.requestAnimationFrame(() => {
        wrapper?.scrollIntoView({ block: "center" });
        wrapper?.querySelector<HTMLElement>("input:not([type=hidden]), textarea")?.focus({ preventScroll: true });
      });
      return false;
    }
    return true;
  }

  function savePdf(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm(event.currentTarget)) return;
    const name = data.name?.trim();
    if (name) void download.run(() => {
      if (paper.current) return printDocument(paper.current, `${name} - Marriage Biodata`);
    });
  }

  async function updateSaved(method: "PUT" | "DELETE") {
    if (!accountId || accountBusy) return;
    if (method === "PUT" && (!formRef.current || !validateForm(formRef.current))) return;
    if (method === "DELETE" && !window.confirm("Delete the biodata saved in your account?")) return;
    const editVersion = edits.current;
    setAccountBusy(true);
    setAccountMessage("");
    try {
      const response = await fetch("/api/shaadiverse/biodata", {
        method,
        ...(method === "PUT" ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data, template, photo }) } : {}),
      });
      const result = await response.json() as { saved: SavedBiodata | null; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Could not update your saved biodata.");
      if (previousAccount.current !== accountId) return;
      setSaved(result.saved);
      if (method === "PUT" && edits.current === editVersion) edits.current = 0;
      setAccountMessage(method === "PUT" ? "Biodata saved to your account." : "Biodata removed from your account.");
    } catch (error) {
      if (previousAccount.current === accountId) {
        setAccountMessage(error instanceof Error ? error.message : "Could not update your saved biodata.");
      }
    } finally {
      if (previousAccount.current === accountId) setAccountBusy(false);
    }
  }

  return (
    <div data-builder="biodata" data-nosnippet="" className="space-y-5 print:hidden">
      <TemplatePicker options={templates} selected={template}
        renderSample={(id) => <BiodataPaper data={sample} photo={samplePhoto} template={id} />}
        select={(value) => { edits.current++; setTemplate(value); setView("preview"); revealDocumentPreview(); }} />
      <BuilderNavigation view={view} onChange={setView} editTarget="biodata-details" />
      <div className={builderColumns}>
        <form ref={formRef} id={formId} noValidate onSubmit={savePdf} className="order-2 min-w-0 scroll-mt-[calc(var(--site-header-offset,72px)+60px)] space-y-4 lg:order-1">
          <section className={panelClass}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-semibold"><Sparkles className="builder-icon size-4" /> Edit your biodata</h2>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => {
                  edits.current++;
                  setData((current) => ({ ...sample, ...current }));
                }}>Try sample biodata</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => {
                  uploadVersion.current++;
                  edits.current++;
                  setData({});
                  setPhoto("");
                  setPhotoError("");
                  setTouched({});
                  setInvalidInputs({});
                  setSubmitted(false);
                }}>Clear details</Button>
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
                edits.current++;
                setPhoto("");
                setPhotoError("");
              }}>Remove photo</Button>}
            {photoError && <p role="alert" className="text-sm text-destructive">{photoError}</p>}
            {submitted && fields.some((field) => fieldError(field)) && (
              <p role="status" className="text-sm font-medium text-destructive">Check the highlighted fields before saving.</p>
            )}
          </section>
          {sections.map((section) => (
            <details key={section.title} open={"open" in section} className={`builder-section group ${panelClass}`}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-2"><span className="builder-section-marker" aria-hidden="true" />{section.title}</span>
                <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="grid gap-3 sm:grid-cols-2">
                {section.fields.map((field) => (
                  <BuilderField key={field.key} name={field.key} label={field.label} value={data[field.key] ?? ""} icon={field.icon}
                    type={"type" in field ? field.type : undefined}
                    placeholder={"placeholder" in field ? field.placeholder : undefined}
                    suggestions={"suggestions" in field ? field.suggestions : undefined}
                    autoComplete={"autoComplete" in field ? field.autoComplete : undefined}
                    required={field.key === "name"}
                    max={field.key === "birth" ? today : undefined}
                    error={submitted || touched[field.key] ? fieldError(field) : undefined}
                    multiline={"multiline" in field && field.multiline}
                    maxLength={biodataFieldLimit("multiline" in field)}
                    onBlur={(event) => {
                      const badInput = event.currentTarget.validity.badInput;
                      setTouched((current) => ({ ...current, [field.key]: true }));
                      if (badInput) setInvalidInputs((current) => ({ ...current, [field.key]: true }));
                    }}
                    onChange={(value) => {
                      edits.current++;
                      if (invalidInputs[field.key]) setInvalidInputs((current) => ({ ...current, [field.key]: false }));
                      setData((current) => ({ ...current, [field.key]: value }));
                    }} />
                ))}
              </div>
            </details>
          ))}
          <section className={panelClass}>
            <h2 className="flex gap-2 font-semibold"><Heart className="size-5" /> Before you share</h2>
            <p className="text-sm text-muted-foreground">Include only what you are comfortable sharing. City and a contact person are usually enough. Leave Aadhaar, exact home address and financial account details out of your biodata.</p>
            <p className="text-sm text-muted-foreground">{(data.contact?.trim() || data.contactEmail?.trim()) ? "Check that your contact person has agreed to share these details." : "Add a contact person or preferred way for a family to reach you."}</p>
          </section>
        </form>
        <DocumentPreview className="biodata-workspace-preview order-1 lg:order-2 lg:sticky lg:top-[calc(var(--site-header-offset,72px)+0.75rem)]" paperRef={paper} templateName={templateName}
          sampleNote={showSample ? "Sample biodata. Enter your details to preview your own document." : undefined}
          renderPaper={(ref) => <BiodataPaper data={showSample ? sample : data} photo={showSample ? samplePhoto : photo} template={template} paperRef={ref} showEmpty={!showSample} />}
          actions={
          <DocumentDownloadActions path={BIODATA_PATH} draft={{ data, template, photo }}>
            <Button type="submit" form={formId} size="sm" disabled={download.busy}>
              <ArrowDownToLine className="size-4" /> Save as PDF
            </Button>
          </DocumentDownloadActions>
        }>
          <p className="text-xs text-muted-foreground">Only filled fields appear in the PDF. Choose Save as PDF in your browser’s print dialog.</p>
          {accountId ? (
            <div className="space-y-2 border-t border-border pt-3">
              <p className="text-xs text-muted-foreground">Save a private copy to your account and return to edit it anytime.</p>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" disabled={accountBusy} onClick={() => void updateSaved("PUT")}>Save biodata</Button>
                {saved && (
                  <>
                    <Button type="button" variant="ghost" size="sm" disabled={accountBusy} onClick={() => {
                      if (edits.current > 0 && !window.confirm("Open your saved biodata and replace the current editor contents?")) return;
                      uploadVersion.current++;
                      edits.current = 0;
                      setData(saved.draft.data);
                      setTemplate(saved.draft.template);
                      setPhoto(saved.draft.photo);
                      setPhotoError("");
                      setTouched({});
                      setInvalidInputs({});
                      setSubmitted(false);
                      setAccountMessage("Saved biodata opened.");
                    }}>Open saved biodata</Button>
                    <Button type="button" variant="ghost" size="sm" disabled={accountBusy} onClick={() => void updateSaved("DELETE")}>Delete saved copy</Button>
                  </>
                )}
              </div>
              <p role="status" className="text-xs text-muted-foreground">{accountMessage}</p>
            </div>
          ) : <p className="text-xs text-muted-foreground">Sign in to save your biodata and edit it whenever you return.</p>}
          {download.error && <p role="alert" className="text-sm text-destructive">{download.error}</p>}
        </DocumentPreview>
      </div>
    </div>
  );
}
