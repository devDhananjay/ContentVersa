import { SITE } from "@/lib/seo";
import { withLocalePrefix } from "@/lib/i18n/config";

/**
 * Build absolute alternates for a path (without locale prefix).
 * Use only for pages with equivalent, indexable content in both languages.
 */
export function buildHreflangAlternates(
  pathWithoutLocale: string
): {
  languages: Record<string, string>;
} {
  const base = SITE.url.replace(/\/$/, "");
  const clean =
    pathWithoutLocale === "/"
      ? ""
      : pathWithoutLocale.startsWith("/")
        ? pathWithoutLocale
        : `/${pathWithoutLocale}`;

  const enPath = clean || "/";
  const enUrl = `${base}${enPath === "/" ? "/" : enPath}`;
  return {
    languages: {
      "en-IN": enUrl,
      "hi-IN": `${base}${withLocalePrefix(enPath, "hi")}`,
      "x-default": enUrl,
    },
  };
}
