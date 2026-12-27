import { BIODATA_PATH, RESUME_MAKER_PATH } from "./document-builders";
import { DOCVERSE_PATH, docverseTools } from "./docverse";
import { allFinanceToolsMeta, FINANCE_TOOLS_PATH } from "./finance-tools";
import { allBusinessToolsMeta, BUSINESS_TOOLS_PATH } from "./business-tools";
import { allEducationToolsMeta, EDUCATION_TOOLS_PATH } from "./education-tools";
import { allIndiaToolsMeta, INDIA_TOOLS_PATH } from "./india-tools";
import { allJobToolsMeta, JOB_TOOLS_PATH } from "./job-tools";
import { developerTools, DEV_TOOLS_PATH } from "./developer-tools";
import { seoTools, SEO_TOOLS_PATH } from "./seo-tools";
import { allLifestyleToolsMeta, LIFESTYLE_TOOLS_PATH } from "./lifestyle-tools";
import { allGoldToolsMeta, GOLD_TOOLS_PATH } from "./gold-tools";
import { socialTools, SOCIAL_TOOLS_PATH } from "./social-tools";
import { mediaTools, MEDIA_TOOLS_PATH } from "./media-tools";
import { TOOL_REGISTRY, toolPath, type ToolSlug } from "./registry";
import { TEXTVERSE_PATH, textverseTools } from "./textverse";

export const DIRECTORY_CATEGORIES = ["Documents", "Images", "Writing", "Finance", "Business", "Education", "India", "Travel & maps", "Developer", "SEO", "Daily"] as const;
export type DirectoryCategory = typeof DIRECTORY_CATEGORIES[number];

type DirectoryTool = {
  path: string;
  title: string;
  description: string;
  category: DirectoryCategory;
  terms: string;
  legacySlug?: ToolSlug;
};

function legacyCategory(badge?: string): DirectoryCategory {
  if (badge === "PDF") return "Documents";
  if (badge === "Finance" || badge === "Banking") return "Finance";
  if (badge === "Language") return "Writing";
  if (badge === "Dev") return "Developer";
  if (badge === "Travel" || badge === "Maps" || badge === "Address") return "Travel & maps";
  if (badge && ["Tax ID", "Food", "Govt", "Vehicle", "Calendar"].includes(badge)) return "India";
  return "Daily";
}

export const directoryTools: DirectoryTool[] = [
  {
    path: BIODATA_PATH,
    title: "Marriage Biodata Maker",
    description: "Create a ShaadiVerse marriage biodata with templates, optional photo, live preview and PDF export.",
    category: "Documents",
    terms: "shaadiverse shaadi marriage matrimonial biodata bio data format wedding शादी विवाह बायोडाटा",
  },
  {
    path: RESUME_MAKER_PATH,
    title: "Resume Maker & ATS Checker",
    description: "Build a resume or CV with PDF templates, an ATS readiness score, and job-specific keyword suggestions.",
    category: "Documents",
    terms: "resume maker resume builder curriculum vitae cv format ats scanner ats checker biodata रिज्यूमे सीवी",
  },
  ...TOOL_REGISTRY.map((tool) => ({
    path: toolPath(tool.slug),
    title: tool.shortTitle,
    description: tool.description,
    category: legacyCategory(tool.badge),
    terms: `${tool.title} ${tool.keywords.join(" ")}`,
    legacySlug: tool.slug,
  })),
  ...Object.entries(docverseTools).map(([slug, tool]): DirectoryTool => ({
    path: `${DOCVERSE_PATH}/${slug}`,
    title: tool.title,
    description: tool.description,
    category: slug === "word-counter" ? "Writing"
      : ["compress-image", "compress-image-10kb", "compress-image-20kb", "compress-image-30kb", "compress-image-50kb", "compress-image-100kb", "compress-image-200kb", "compress-image-500kb", "resize-image", "bulk-image-resizer", "edit-image", "crop-image", "remove-background", "redact-image", "aadhaar-masking", "image-collage", "image-base64", "passport-photo", "stamp-size-photo", "resize-signature", "signature-cropper", "signature-background-cleaner", "photo-signature-merge", "id-card-print-layout", "jpg-to-png", "png-to-jpg", "jpg-to-webp", "webp-to-jpg", "svg-to-png", "heic-to-jpg", "image-exif-metadata", "image-color-palette", "pixelate-image", "grayscale-dpi-aspect", "handwritten-declaration-resizer", "thumb-impression-resizer"].includes(slug) ? "Images" : "Documents",
    terms: slug.replaceAll("-", " "),
  })),
  ...Object.entries(textverseTools).map(([slug, tool]): DirectoryTool => ({
    path: `${TEXTVERSE_PATH}/${slug}`,
    title: tool.title,
    description: tool.description,
    category: "Writing",
    terms: tool.keywords,
  })),
  ...allFinanceToolsMeta.map((tool): DirectoryTool => ({
    path: `${FINANCE_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Finance",
    terms: tool.keywords.join(" "),
  })),
  ...allBusinessToolsMeta.map((tool): DirectoryTool => ({
    path: `${BUSINESS_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Business",
    terms: tool.keywords.join(" "),
  })),
  ...allEducationToolsMeta.map((tool): DirectoryTool => ({
    path: `${EDUCATION_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Education",
    terms: tool.keywords.join(" "),
  })),
  ...allJobToolsMeta.map((tool): DirectoryTool => ({
    path: `${JOB_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Education",
    terms: tool.keywords.join(" "),
  })),
  ...allIndiaToolsMeta.map((tool): DirectoryTool => ({
    path: `${INDIA_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "India",
    terms: tool.keywords.join(" "),
  })),
  ...developerTools.map((tool): DirectoryTool => ({
    path: `${DEV_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Developer",
    terms: tool.keywords.join(" "),
  })),
  ...seoTools.map((tool): DirectoryTool => ({
    path: `${SEO_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "SEO",
    terms: tool.keywords.join(" "),
  })),
  ...allLifestyleToolsMeta.map((tool): DirectoryTool => ({
    path: `${LIFESTYLE_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Daily",
    terms: tool.keywords.join(" "),
  })),
  ...allGoldToolsMeta.map((tool): DirectoryTool => ({
    path: `${GOLD_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Finance",
    terms: tool.keywords.join(" "),
  })),
  ...socialTools.map((tool): DirectoryTool => ({
    path: `${SOCIAL_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Daily",
    terms: tool.keywords.join(" "),
  })),
  ...mediaTools.map((tool): DirectoryTool => ({
    path: `${MEDIA_TOOLS_PATH}/${tool.slug}`,
    title: tool.title,
    description: tool.description,
    category: "Daily",
    terms: tool.keywords.join(" "),
  })),
];
