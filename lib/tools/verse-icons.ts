import {
  Bot,
  Briefcase,
  Calculator,
  CalendarClock,
  Clapperboard,
  ClipboardCheck,
  Code2,
  Coins,
  FileText,
  Film,
  Globe,
  GraduationCap,
  Heart,
  HeartPulse,
  Image as ImageIcon,
  Languages,
  MapPin,
  Search,
  Share2,
  TrainFront,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { VerseModuleId } from "./catalog";

export interface VerseVisualMeta {
  icon: LucideIcon;
  boxClass: string;
}

export const VERSE_ICONS: Record<VerseModuleId, VerseVisualMeta> = {
  shaadiverse: {
    icon: Heart,
    boxClass: "bg-primary/10 text-primary",
  },
  imageverse: {
    icon: ImageIcon,
    boxClass: "bg-sky-500/12 text-sky-600 dark:bg-sky-400/15 dark:text-sky-400",
  },
  pdfverse: {
    icon: FileText,
    boxClass: "bg-rose-500/12 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400",
  },
  formverse: {
    icon: ClipboardCheck,
    boxClass: "bg-indigo-500/12 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400",
  },
  dailyverse: {
    icon: CalendarClock,
    boxClass: "bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400",
  },
  studyverse: {
    icon: GraduationCap,
    boxClass: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400",
  },
  businessverse: {
    icon: Briefcase,
    boxClass: "bg-cyan-500/12 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-400",
  },
  moneyverse: {
    icon: Wallet,
    boxClass: "bg-green-500/12 text-green-600 dark:bg-green-400/15 dark:text-green-400",
  },
  developerverse: {
    icon: Code2,
    boxClass: "bg-violet-500/12 text-violet-600 dark:bg-violet-400/15 dark:text-violet-400",
  },
  socialverse: {
    icon: Share2,
    boxClass: "bg-pink-500/12 text-pink-600 dark:bg-pink-400/15 dark:text-pink-400",
  },
  travelverse: {
    icon: TrainFront,
    boxClass: "bg-orange-500/12 text-orange-600 dark:bg-orange-400/15 dark:text-orange-400",
  },
  healthverse: {
    icon: HeartPulse,
    boxClass: "bg-red-500/12 text-red-600 dark:bg-red-400/15 dark:text-red-400",
  },
  textverse: {
    icon: Languages,
    boxClass: "bg-teal-500/12 text-teal-600 dark:bg-teal-400/15 dark:text-teal-400",
  },
  mediaverse: {
    icon: Film,
    boxClass: "bg-purple-500/12 text-purple-600 dark:bg-purple-400/15 dark:text-purple-400",
  },
  ai: {
    icon: Bot,
    boxClass: "bg-fuchsia-500/12 text-fuchsia-600 dark:bg-fuchsia-400/15 dark:text-fuchsia-400",
  },
  goldverse: {
    icon: Coins,
    boxClass: "bg-yellow-500/12 text-yellow-700 dark:bg-yellow-400/15 dark:text-yellow-400",
  },
  cineverse: {
    icon: Clapperboard,
    boxClass: "bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400",
  },
};

export const CATEGORY_VISUALS: Record<string, VerseVisualMeta> = {
  Documents: VERSE_ICONS.pdfverse,
  Images: VERSE_ICONS.imageverse,
  Writing: VERSE_ICONS.textverse,
  Finance: VERSE_ICONS.moneyverse,
  Business: VERSE_ICONS.businessverse,
  Education: VERSE_ICONS.studyverse,
  India: {
    icon: Globe,
    boxClass: "bg-orange-500/12 text-orange-600 dark:bg-orange-400/15 dark:text-orange-400",
  },
  "Travel & maps": {
    icon: MapPin,
    boxClass: "bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400",
  },
  Developer: VERSE_ICONS.developerverse,
  SEO: {
    icon: Search,
    boxClass: "bg-amber-500/12 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400",
  },
  Daily: VERSE_ICONS.dailyverse,
};

export function resolveHubVisual(hubOrPath: string): VerseVisualMeta {
  const s = hubOrPath.toLowerCase();
  if (s.includes("shaadi") || s.includes("biodata")) return VERSE_ICONS.shaadiverse;
  if (s.includes("resume-maker")) return { icon: Briefcase, boxClass: "bg-primary/10 text-primary" };
  if (s.includes("gold")) return VERSE_ICONS.goldverse;
  if (s.includes("exam") || s.includes("form") || s.includes("declaration") || s.includes("thumb")) {
    return VERSE_ICONS.formverse;
  }
  if (s.includes("image") || s.includes("photo") || s.includes("jpg") || s.includes("png") || s.includes("webp") || s.includes("svg") || s.includes("exif") || s.includes("crop") || s.includes("resize") || s.includes("pixel") || s.includes("grayscale")) {
    return VERSE_ICONS.imageverse;
  }
  if (s.includes("pdf") || s.includes("docverse") || s.includes("validator") || s.includes("scan")) {
    return VERSE_ICONS.pdfverse;
  }
  if (s.includes("whatsapp") || s.includes("social") || s.includes("creator") || s.includes("shortener") || s.includes("qr")) {
    return VERSE_ICONS.socialverse;
  }
  if (s.includes("subtitle") || s.includes("video") || s.includes("media") || s.includes("audio")) {
    return VERSE_ICONS.mediaverse;
  }
  if (s.includes("wellness") || s.includes("bmi") || s.includes("health") || s.includes("sleep") || s.includes("water")) {
    return VERSE_ICONS.healthverse;
  }
  if (s.includes("business") || s.includes("invoice") || s.includes("khata") || s.includes("seller") || s.includes("salary")) {
    return VERSE_ICONS.businessverse;
  }
  if (s.includes("finance") || s.includes("tax") || s.includes("emi") || s.includes("sip") || s.includes("money")) {
    return VERSE_ICONS.moneyverse;
  }
  if (s.includes("education") || s.includes("study") || s.includes("cgpa") || s.includes("job") || s.includes("typing")) {
    return VERSE_ICONS.studyverse;
  }
  if (s.includes("developer") || s.includes("json") || s.includes("checksum") || s.includes("code")) {
    return VERSE_ICONS.developerverse;
  }
  if (s.includes("seo")) return CATEGORY_VISUALS.SEO;
  if (s.includes("text") || s.includes("hindi") || s.includes("kruti") || s.includes("letter")) {
    return VERSE_ICONS.textverse;
  }
  if (s.includes("india") || s.includes("aqi") || s.includes("pnr") || s.includes("train")) {
    return VERSE_ICONS.travelverse;
  }
  if (s.includes("calc")) {
    return {
      icon: Calculator,
      boxClass: "bg-primary/10 text-primary",
    };
  }
  if (s.includes("lifestyle") || s.includes("daily") || s.includes("notepad") || s.includes("planner")) {
    return VERSE_ICONS.dailyverse;
  }
  return {
    icon: Wrench,
    boxClass: "bg-primary/10 text-primary",
  };
}
