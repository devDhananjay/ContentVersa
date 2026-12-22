import { stripLocalePrefix } from "@/lib/i18n/config";

const PRIVATE_ROOTS = new Set([
  "admin", "api", "auth", "dashboard", "login", "sign-in", "sign-up", "create",
  "bookmarks", "settings", "account", "uploads", "_next", "s",
]);

const ARTICLE_ROOTS = new Set(["blog", "blogs", "categories", "category"]);

export function publicTrafficPath(value: string) {
  if (value.length > 500 || !/^\/(?![\/\\])[^?#\\\s]*$/.test(value)) return null;
  const path = value.replace(/\/+$/, "") || "/";
  try {
    if (new URL(path, "https://contentverse.co.in").pathname !== path) return null;
  } catch {
    return null;
  }
  const root = stripLocalePrefix(path).split("/")[1];
  if (PRIVATE_ROOTS.has(root) || /\.[a-z0-9]{1,12}$/i.test(path)) return null;
  return path;
}

export function trafficModule(path: string) {
  const [, root, section] = stripLocalePrefix(path).split("/");
  if (!root) return "home";
  if (root === "tools") {
    if (section === "docverse") return "documentverse";
    return "tools";
  }
  if (root === "jobs" && section === "tools") return "examverse";
  if (root === "huid-verification") return "goldverse";
  if (ARTICLE_ROOTS.has(root)) return "articles";
  return root;
}

const MODULE_NAMES: Record<string, string> = {
  ai: "ContentVerse AI", articles: "Articles", bhashaverse: "BhashaVerse", businessverse: "BusinessVerse",
  cineverse: "CineVerse", cyberverse: "CyberVerse", dailyverse: "DailyVerse", documentverse: "DocumentVerse",
  examverse: "ExamVerse", gameverse: "GameVerse", goldverse: "GoldVerse", home: "Home",
  jobpilot: "JobPilot", languageverse: "LanguageVerse", moneyverse: "MoneyVerse", salaryverse: "SalaryVerse",
  shaadiverse: "ShaadiVerse", travelverse: "TravelVerse", yojanaverse: "YojanaVerse",
};

export function trafficModuleName(module: string) {
  return Object.hasOwn(MODULE_NAMES, module) ? MODULE_NAMES[module] :
    module.replace(/(^|-)([a-z])/g, (_, prefix: string, letter: string) => (prefix ? " " : "") + letter.toUpperCase());
}
