import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { developerTools, DEV_TOOLS_PATH, existingDevLinks } from "@/lib/tools/developer-tools";

export const metadata = buildMetadata({
  title: "DeveloperVerse | Free Browser Developer Tools",
  description: "JSON/CSV/XML/YAML formatters, Base64/URL/Unix/SHA-256 tools, Regex tester, JWT decoder, Cron builder, WCAG contrast & CSS generators.",
  path: DEV_TOOLS_PATH,
  keywords: ["DeveloperVerse", "JSON formatter", "JWT decoder", "regex tester", "WCAG contrast checker"],
});

export default function DeveloperHubPage() {
  return (
    <VerseHubPage
      title="DeveloperVerse — Free Browser Developer Utilities"
      description="Format data, encode tokens, test regex, decode JWTs and inspect CSS colors purely on your device without sending code or secrets to a server."
      basePath={DEV_TOOLS_PATH}
      tools={developerTools}
      extraLinks={existingDevLinks}
    />
  );
}
