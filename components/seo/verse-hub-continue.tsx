import { ArrowRight } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { getRequestLocale } from "@/lib/i18n/locale-server";

const LINKS = [
  { href: "/tools", en: "India Tools", hi: "भारत टूल्स" },
  { href: "/documentverse", en: "DocumentVerse", hi: "DocumentVerse" },
  { href: "/examverse", en: "ExamVerse", hi: "ExamVerse" },
  { href: "/salaryverse", en: "SalaryVerse", hi: "SalaryVerse" },
  { href: "/languageverse", en: "LanguageVerse", hi: "LanguageVerse" },
  { href: "/guides", en: "India Guides", hi: "भारत गाइड्स" },
  { href: "/jobs", en: "Jobs", hi: "नौकरियाँ" },
  { href: "/news", en: "Live News", hi: "लाइव न्यूज़" },
] as const;

/** Crawlable next hubs after a verse page, without rewriting the hub copy. */
export async function VerseHubContinue({ current }: { current: string }) {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const links = LINKS.filter((link) => link.href !== current);

  return (
    <nav
      aria-label={t(dict, "hubs.relatedTitle")}
      className="mt-2 rounded-3xl border bg-card p-6 md:p-8"
    >
      <h2 className="mb-4 font-display text-lg font-bold">{t(dict, "hubs.relatedTitle")}</h2>
      <div className="flex flex-wrap gap-2">
        {links.map((link) => (
          <LocaleLink
            key={link.href}
            href={link.href}
            className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3.5 py-1.5 text-sm font-medium transition-colors hover:border-neon-purple/40 hover:text-neon-purple"
          >
            {locale === "hi" ? link.hi : link.en}
            <ArrowRight className="h-3.5 w-3.5 opacity-60" aria-hidden />
          </LocaleLink>
        ))}
      </div>
    </nav>
  );
}
