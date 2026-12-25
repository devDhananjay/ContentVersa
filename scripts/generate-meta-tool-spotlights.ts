/** Refresh the social card catalog from the public tools sitemap and tool metadata. */
import { readFile, writeFile } from "node:fs/promises";
import { getUnifiedToolCatalog, HOME_VERSE_MODULES, VERSE_MODULES } from "../lib/tools/catalog";
import { DOCVERSE_SEO } from "../lib/tools/docverse-seo";
import { getHindiLegacyTool } from "../lib/tools/hindi-legacy-tools";
import type { ToolSlug } from "../lib/tools/registry";
import { TIMED_TOOL_HINDI } from "../lib/tools/timed-tool-seo";
import { getToolGuide } from "../lib/tools/tool-guides";

const sitemap = new URL("https://contentverse.co.in/tools-sitemap.xml");
const catalog = new Map(getUnifiedToolCatalog().map(tool => [tool.path, tool]));

const verseNames = new Map(VERSE_MODULES.map(module => [module.id, module.name]));
const hubNames = new Map(HOME_VERSE_MODULES
  .filter(module => !module.href.startsWith("/tools/"))
  .map(module => [module.href, module.name]));
const toolHubs: Record<string, string> = {
  "/tools": "ContentVerse Tools",
  "/tools/all": "ContentVerse Tools",
  "/tools/docverse": "DocVerse",
  "/tools/business": "BusinessVerse",
  "/tools/developer": "DeveloperVerse",
  "/tools/education": "StudyVerse",
  "/tools/finance": "MoneyVerse",
  "/tools/image": "ImageVerse",
  "/tools/india": "TravelVerse",
  "/tools/lifestyle": "DailyVerse",
  "/tools/media": "MediaVerse",
  "/tools/pdf": "PDFVerse",
  "/tools/seo": "DeveloperVerse",
  "/tools/social": "SocialVerse",
  "/tools/text": "TextVerse",
  "/jobs/tools": "JobVerse",
  "/goldverse/calculators": "GoldVerse",
};

function toolModule(path: string, verse: Parameters<typeof verseNames.get>[0] | undefined) {
  const section = hubNames.get(path) ?? toolHubs[path];
  if (section) return section;
  if (path.startsWith("/jobs/tools/")) return "JobVerse";
  if (path.startsWith("/tools/docverse/") && path !== "/tools/docverse/exam-documents") return "DocVerse";
  return (verse && verseNames.get(verse)) || "ContentVerse Tools";
}

const hubs: Record<string, [title: string, description: string]> = {
  "/tools": ["ContentVerse Tools", "Explore calculators, PDF and image utilities, and tools for work, study and everyday tasks."],
  "/tools/all": ["All Tools", "Search the ContentVerse directory to find a tool by its name or the task you want to complete."],
  "/tools/docverse": ["DocVerse", "Prepare PDFs, photos and signatures for forms, exams and document uploads."],
  "/tools/pdf": ["PDF Tools", "Find tools to compress, merge, split and work with PDF files."],
  "/tools/image": ["Image Tools", "Find tools to resize photos, change image formats and prepare images for uploads."],
  "/tools/finance": ["Finance Calculators", "Compare loan payments, savings goals and other money estimates with dedicated calculators."],
  "/tools/business": ["Business Tools", "Find tools for invoicing, GST calculations and everyday business tasks."],
  "/tools/education": ["Education Tools", "Check attendance, grades and study-related calculations."],
  "/tools/india": ["India Tools", "Find Indian public information and everyday utilities for forms and lookups."],
  "/jobs/tools": ["Career Tools", "Prepare for job applications and practise your typing with career utilities."],
  "/tools/developer": ["Developer Tools", "Explore formatters, validators and data conversion utilities for everyday development work."],
  "/tools/seo": ["SEO Tools", "Find utilities for metadata, sitemap and search indexing checks."],
  "/tools/lifestyle": ["Lifestyle Tools", "Open everyday calculators and time utilities in your browser."],
  "/goldverse/calculators": ["Gold Calculators", "Estimate gold value, compare making charges and work with different purity levels."],
  "/tools/text": ["Text Tools", "Explore writing, text conversion and language utilities."],
  "/tools/social": ["Social Media Tools", "Find tools for formatting and preparing content for social platforms."],
  "/tools/media": ["Media Tools", "Explore utilities for audio, video and other media tasks."],
};

const hindi: Record<string, [title: string, description: string]> = {
  "/tools": ["कंटेंटवर्स टूल्स", "PDF, फोटो, कैलकुलेटर, पढ़ाई और रोज़मर्रा के काम के टूल्स देखें।"],
  "/tools/all": ["सभी ऑनलाइन टूल्स", "टूल के नाम या अपने काम से कंटेंटवर्स की डायरेक्टरी में खोजें।"],
  "/tools/education/attendance-calculator": ["अटेंडेंस कैलकुलेटर", "कुल और अटेंड की गई क्लास से उपस्थिति प्रतिशत निकालें। लक्ष्य तक पहुँचने के लिए बची हुई क्लास की संख्या देखें।"],
  "/tools/text/voice-to-text": ["आवाज़ से टेक्स्ट", "माइक्रोफ़ोन से हिंदी में बोलें और मिले हुए टेक्स्ट को संपादित या कॉपी करें।"],
  "/documentverse": ["डॉक्यूमेंटवर्स", "PDF, फोटो और दस्तावेज़ तैयार करने के लिए ऑनलाइन टूल्स खोजें।"],
  "/dailyverse": ["डेलीवर्स", "रोज़मर्रा के काम के लिए मौसम, पिनकोड और दूसरे उपयोगी टूल्स खोजें।"],
  "/examverse": ["एग्ज़ामवर्स", "परीक्षा के आवेदन के लिए फोटो, सिग्नेचर और दस्तावेज़ तैयार करने के टूल्स देखें।"],
  "/languageverse": ["लैंग्वेजवर्स", "हिंदी टाइपिंग, भाषा और टेक्स्ट के टूल्स खोजें।"],
  "/salaryverse": ["सैलरीवर्स", "सैलरी और उससे जुड़ी गणनाओं के लिए कैलकुलेटर खोजें।"],
  "/businessverse": ["बिज़नेसवर्स", "बिल, GST और दूसरे व्यावसायिक कामों के लिए टूल्स खोजें।"],
  "/gameverse": ["गेमवर्स", "ब्राउज़र में खेलने के लिए उपलब्ध गेम देखें।"],
  "/yojanaverse": ["योजनावर्स", "सरकारी योजनाएँ देखें और पात्रता, दस्तावेज़ व आधिकारिक लिंक जाँचें।"],
  "/travelverse": ["ट्रैवलवर्स", "यात्रा की योजना बनाने के लिए नक्शे और उपयोगी टूल्स खोजें।"],
  "/cyberverse": ["साइबरवर्स", "डिजिटल सुरक्षा और ऑनलाइन धोखाधड़ी से बचाव की जानकारी देखें।"],
  "/moneyverse": ["मनीवर्स", "पैसे की योजना के लिए कैलकुलेटर और वित्तीय गाइड खोजें।"],
  "/goldverse": ["गोल्डवर्स", "सोने के भाव, शुद्धता और कीमत का अनुमान लगाने के टूल्स खोजें।"],
};

function makeEntry(path: string) {
  const isHindi = path.startsWith("/hi/");
  const basePath = isHindi ? path.slice(3) : path;
  const tool = catalog.get(basePath);
  const hub = hubs[basePath];
  const slug = basePath.split("/").at(-1)!;
  const legacy = isHindi && basePath === `/tools/${slug}` ? getHindiLegacyTool(slug as ToolSlug) : undefined;
  const doc = isHindi && basePath.startsWith("/tools/docverse/") ? DOCVERSE_SEO[slug] : undefined;
  const timed = isHindi ? TIMED_TOOL_HINDI[basePath as keyof typeof TIMED_TOOL_HINDI] : undefined;
  const translation = hindi[basePath];
  const [title, description] = isHindi
    ? translation ?? [
      legacy?.shortTitle ?? (doc?.titleHi ?? timed?.title)?.split(" — ")[0],
      legacy?.description ?? doc?.descriptionHi ?? timed?.description,
    ]
    : [tool?.name ?? hub?.[0], tool?.description ?? hub?.[1]];

  if (!title?.trim() || !description?.trim()) {
    throw new Error(`Add social card copy for ${path}`);
  }

  const guide = isHindi ? legacy?.guide : tool && getToolGuide(slug);
  const example = guide?.examples?.[0];
  return {
    path,
    title,
    description,
    section: tool?.category ?? "Tool directory",
    module: toolModule(basePath, tool?.verse),
    ...(example ? { example: example.body } : {}),
  };
}

async function main() {
  const snapshot = process.argv[2];
  const xml = snapshot ? await readFile(snapshot, "utf8") : await fetch(sitemap, { signal: AbortSignal.timeout(30000) }).then(response => {
    if (!response.ok) throw new Error(`Tool sitemap returned ${response.status}`);
    return response.text();
  });
  const urls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(([, value]) => new URL(value));
  const paths = new Set(urls.map(url => url.pathname));
  if (!urls.length || urls.length !== paths.size || urls.some(url => url.origin !== sitemap.origin || url.search || url.hash)) {
    throw new Error("Tool sitemap is empty or contains duplicate or unexpected URLs");
  }

  const entries = [...paths].sort().map(makeEntry);
  const destination = new URL("./meta-tool-spotlights.json", import.meta.url);
  await writeFile(destination, `[\n${entries.map(entry => `  ${JSON.stringify(entry)}`).join(",\n")}\n]\n`);
  console.log(`Saved ${entries.length} tool and hub card entries`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
