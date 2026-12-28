import Link from "next/link";
import { ArrowRight, BookOpen, Calculator, CheckCircle2, Compass, FileText, Landmark, LayoutGrid, Lightbulb, ListChecks } from "lucide-react";
import { ToolRelatedIcon } from "./tool-related-links";
import { withLocalePrefix, type AppLocale } from "@/lib/i18n/config";
import { getGlobal3000Meta } from "@/lib/tools/packs/global3000/manifest";
import { loadGlobal3000Pack } from "@/lib/tools/packs/global3000/pack-loader";
import { getToolGuide } from "@/lib/tools/tool-guides";
import type { CalcField, CalcToolDef, VerseToolMeta } from "@/lib/tools/verse-types";
import type { InteractiveToolDef } from "@/lib/tools/interactive-types";
import { InlineDisplayAd } from "@/components/ads/inline-display-ad";
import { BandAd } from "@/components/ads/band-ad";

type Details = Partial<CalcToolDef> & Partial<InteractiveToolDef>;

const box = "min-w-0 rounded-[1.75rem] border border-[#e5d9c7] bg-card p-5 shadow-[0_14px_40px_-28px_rgba(73,52,28,0.28)] sm:p-8 dark:border-white/10 dark:shadow-[0_14px_40px_-28px_rgba(0,0,0,0.75)]";
const heading = "font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl";
const prose = "text-sm leading-7 text-muted-foreground sm:text-base";

type HubInfo = {
  context: [string, string];
  tips: [string, string][];
  links: { href: string; label: string; hi: string }[];
};

const hubInfo: Record<string, HubInfo> = {
  lifestyle: {
    context: [
      "Use this tool for everyday planning, checking measurements, and comparing values before making a practical decision.",
      "रोज़मर्रा की योजना बनाने, माप जाँचने और निर्णय लेने से पहले मानों की तुलना करने के लिए इस टूल का उपयोग करें।",
    ],
    tips: [
      ["Check the units printed on labels, bills, or measuring devices before entering a value.", "मान दर्ज करने से पहले लेबल, बिल या मापने वाले उपकरण पर लिखी इकाइयाँ जाँचें।"],
      ["Compare two or more scenarios by changing one input at a time.", "एक बार में एक इनपुट बदलकर दो या अधिक स्थितियों की तुलना करें।"],
      ["Keep the full precision during intermediate steps and round only the final result.", "बीच के चरणों में पूरी सटीकता रखें और केवल अंतिम परिणाम को राउंड करें।"],
    ],
    links: [
      { href: "/tools/education", label: "Education and science tools", hi: "शिक्षा और विज्ञान टूल" },
      { href: "/tools/india", label: "Everyday India utilities", hi: "भारत के रोज़मर्रा के टूल" },
      { href: "/guides", label: "Guides and explainers", hi: "गाइड और जानकारी" },
    ],
  },
  finance: {
    context: [
      "Use the result to plan a budget and compare financial options. Actual payments can differ because of fees, taxes, lender terms, and changes in rates.",
      "बजट बनाने और वित्तीय विकल्पों की तुलना करने के लिए परिणाम का उपयोग करें। शुल्क, कर और दरों के कारण वास्तविक भुगतान अलग हो सकता है।",
    ],
    tips: [
      ["Use the same time period for interest rates, payments, and income.", "ब्याज दर, भुगतान और आय के लिए एक ही समयावधि का उपयोग करें।"],
      ["Include fees and taxes separately if the calculation does not ask for them.", "यदि गणना में शुल्क और कर नहीं पूछे गए हैं, तो उन्हें अलग से शामिल करें।"],
      ["Confirm important figures with your bank statement, contract, or official tax guidance.", "महत्वपूर्ण आँकड़ों की पुष्टि बैंक स्टेटमेंट, अनुबंध या आधिकारिक कर जानकारी से करें।"],
    ],
    links: [
      { href: "/tools/business", label: "Business calculators", hi: "व्यावसायिक कैलकुलेटर" },
      { href: "/guides/money", label: "Money guides", hi: "पैसे से जुड़ी गाइड" },
      { href: "/goldverse", label: "Gold rates and calculators", hi: "सोने के भाव और कैलकुलेटर" },
    ],
  },
  business: {
    context: [
      "This tool can help you review pricing, costs, and routine business tasks before sharing figures with customers or colleagues.",
      "ग्राहकों या सहयोगियों के साथ आँकड़े साझा करने से पहले कीमत, लागत और व्यावसायिक कार्यों की समीक्षा के लिए इस टूल का उपयोग करें।",
    ],
    tips: [
      ["Use figures from the same reporting period and the same currency.", "एक ही अवधि और एक ही मुद्रा के आँकड़े इस्तेमाल करें।"],
      ["Check whether your amounts include GST or other taxes.", "जाँचें कि आपकी राशियों में GST या अन्य कर शामिल हैं या नहीं।"],
      ["Compare the output with invoices and accounting records before sending it.", "भेजने से पहले परिणाम की तुलना इनवॉइस और लेखा रिकॉर्ड से करें।"],
    ],
    links: [
      { href: "/tools/finance", label: "Finance calculators", hi: "वित्त कैलकुलेटर" },
      { href: "/tools/docverse", label: "Document and PDF tools", hi: "दस्तावेज़ और PDF टूल" },
      { href: "/tools/seo", label: "SEO tools", hi: "SEO टूल" },
    ],
  },
  education: {
    context: [
      "Use this tool to check homework, practise problems, and understand how changing an input affects the answer.",
      "होमवर्क जाँचने, प्रश्नों का अभ्यास करने और इनपुट बदलने पर उत्तर कैसे बदलता है यह समझने के लिए इस टूल का उपयोग करें।",
    ],
    tips: [
      ["Write down the known values and their units before starting.", "शुरू करने से पहले ज्ञात मान और उनकी इकाइयाँ लिखें।"],
      ["Match the notation and method used in your textbook or assignment.", "अपनी पाठ्यपुस्तक या असाइनमेंट में दिए गए संकेतों और विधि से मिलान करें।"],
      ["Estimate the answer first so you can spot typing or unit errors.", "टाइपिंग या इकाई की गलती पहचानने के लिए पहले अनुमानित उत्तर सोचें।"],
    ],
    links: [
      { href: "/examverse", label: "Exam preparation resources", hi: "परीक्षा तैयारी के संसाधन" },
      { href: "/tools/lifestyle", label: "Daily and conversion tools", hi: "दैनिक और रूपांतरण टूल" },
      { href: "/jobs/tools", label: "Career and practice tools", hi: "करियर और अभ्यास टूल" },
    ],
  },
  developer: {
    context: [
      "Use this utility while writing, reviewing, or debugging code, and compare its output with a small test case.",
      "कोड लिखते, समीक्षा करते या डीबग करते समय इस टूल का उपयोग करें और छोटे टेस्ट केस से परिणाम की तुलना करें।",
    ],
    tips: [
      ["Start with a small sample and check encoding, whitespace, and letter case.", "छोटे नमूने से शुरू करें और एन्कोडिंग, स्पेस तथा अक्षरों का केस जाँचें।"],
      ["Remove passwords, API keys, and personal data from sample input.", "नमूना इनपुट से पासवर्ड, API कुंजी और व्यक्तिगत डेटा हटा दें।"],
      ["Keep a copy of the original input before replacing it with processed output.", "मूल इनपुट को बदलने से पहले उसकी एक कॉपी रखें।"],
    ],
    links: [
      { href: "/tools/text", label: "Text utilities", hi: "टेक्स्ट टूल" },
      { href: "/tools/seo", label: "Website SEO tools", hi: "वेबसाइट SEO टूल" },
      { href: "/tools/education", label: "Math and science tools", hi: "गणित और विज्ञान टूल" },
    ],
  },
  seo: {
    context: [
      "Use this tool as part of a content or website review, then check the published page to confirm the final result.",
      "कंटेंट या वेबसाइट की समीक्षा में इस टूल का उपयोग करें, फिर अंतिम परिणाम के लिए प्रकाशित पेज जाँचें।",
    ],
    tips: [
      ["Write for readers first and use search terms naturally.", "पहले पाठकों के लिए लिखें और खोज शब्दों का स्वाभाविक उपयोग करें।"],
      ["Check titles, descriptions, and links on both desktop and mobile.", "डेस्कटॉप और मोबाइल दोनों पर शीर्षक, विवरण और लिंक जाँचें।"],
      ["Review the actual published page after making changes.", "बदलाव करने के बाद प्रकाशित पेज की समीक्षा करें।"],
    ],
    links: [
      { href: "/tools/social", label: "Social media tools", hi: "सोशल मीडिया टूल" },
      { href: "/tools/developer", label: "Developer tools", hi: "डेवलपर टूल" },
      { href: "/tools/text", label: "Text utilities", hi: "टेक्स्ट टूल" },
    ],
  },
  india: {
    context: [
      "Use this utility to prepare for everyday tasks in India. Local rules and procedures can vary by state, city, or service provider.",
      "भारत में रोज़मर्रा के कार्यों की तैयारी के लिए इस टूल का उपयोग करें। राज्य, शहर या सेवा प्रदाता के अनुसार नियम अलग हो सकते हैं।",
    ],
    tips: [
      ["Check your state or local authority's current requirements.", "अपने राज्य या स्थानीय प्राधिकरण की वर्तमान आवश्यकताएँ जाँचें।"],
      ["Compare entered details with your official documents.", "दर्ज किए गए विवरण की तुलना अपने आधिकारिक दस्तावेज़ों से करें।"],
      ["Verify final information on the relevant official portal.", "संबंधित आधिकारिक पोर्टल पर अंतिम जानकारी सत्यापित करें।"],
    ],
    links: [
      { href: "/tools/finance", label: "Finance calculators", hi: "वित्त कैलकुलेटर" },
      { href: "/tools/lifestyle", label: "Daily utility tools", hi: "दैनिक उपयोग के टूल" },
      { href: "/guides", label: "Guides and explainers", hi: "गाइड और जानकारी" },
    ],
  },
  social: {
    context: [
      "Use this tool to prepare posts and messages, then preview the result on the platform where you plan to publish.",
      "पोस्ट और संदेश तैयार करने के लिए इस टूल का उपयोग करें, फिर प्रकाशित करने वाले प्लेटफ़ॉर्म पर परिणाम देखें।",
    ],
    tips: [
      ["Check the platform's current character and formatting limits.", "प्लेटफ़ॉर्म की वर्तमान अक्षर और फ़ॉर्मैटिंग सीमाएँ जाँचें।"],
      ["Open links and check mentions before publishing.", "प्रकाशित करने से पहले लिंक खोलें और मेंशन जाँचें।"],
      ["Avoid including private contact details in public posts.", "सार्वजनिक पोस्ट में निजी संपर्क विवरण शामिल न करें।"],
    ],
    links: [
      { href: "/tools/media", label: "Media tools", hi: "मीडिया टूल" },
      { href: "/tools/seo", label: "SEO tools", hi: "SEO टूल" },
      { href: "/tools/text", label: "Text utilities", hi: "टेक्स्ट टूल" },
    ],
  },
  media: {
    context: [
      "Use this tool when preparing images, audio, video, or other media for sharing, uploading, or storage.",
      "छवियों, ऑडियो, वीडियो या अन्य मीडिया को साझा करने, अपलोड करने या सहेजने की तैयारी में इस टूल का उपयोग करें।",
    ],
    tips: [
      ["Keep an original copy of your file before editing or converting it.", "फ़ाइल संपादित या रूपांतरित करने से पहले मूल कॉपी रखें।"],
      ["Check the format and size accepted by the destination website or app.", "गंतव्य वेबसाइट या ऐप द्वारा स्वीकार किए जाने वाले फ़ॉर्मैट और आकार जाँचें।"],
      ["Preview the output to make sure the quality is suitable.", "गुणवत्ता सुनिश्चित करने के लिए आउटपुट का प्रीव्यू देखें।"],
    ],
    links: [
      { href: "/tools/docverse", label: "Document and PDF tools", hi: "दस्तावेज़ और PDF टूल" },
      { href: "/tools/social", label: "Social media tools", hi: "सोशल मीडिया टूल" },
      { href: "/tools/image", label: "Image tools", hi: "इमेज टूल" },
    ],
  },
};

function short(value: unknown, max = 240): string {
  const text = String(value ?? "");
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function fieldValue(field: CalcField, value: unknown, hi: boolean): string {
  if (field.options) {
    const option = field.options.find((o) => String(o.value) === String(value));
    if (option) return option.label;
  }
  if (typeof value === "boolean") return value ? (hi ? "हाँ" : "Yes") : hi ? "नहीं" : "No";
  return short(value);
}

function run(def: Details, values: Record<string, string | number | boolean>) {
  if (typeof def.compute !== "function") return null;
  try {
    const out = def.compute(values);
    if (!out || out.error || !Array.isArray(out.metrics) || !out.metrics.length) return null;
    if (out.metrics.some((m) => /NaN|Infinity|undefined/.test(String(m.value)))) return null;
    return out;
  } catch {
    return null;
  }
}

async function loadDetails(tool: VerseToolMeta): Promise<Details> {
  const direct = tool as Details;
  if (direct.fields?.length || direct.inputLabel) return direct;
  try {
    const meta = getGlobal3000Meta(tool.slug);
    if (meta) {
      const pack = await loadGlobal3000Pack(meta.packId);
      const found =
        pack.calc?.find((t) => t.slug === tool.slug) ??
        pack.interactive?.find((t) => t.slug === tool.slug);
      if (found) return found as Details;
    }
  } catch {
    // The page can still show guidance based on the tool's metadata.
  }
  return direct;
}

export async function ToolDetailedGuide({
  tool,
  hubTitle,
  hubPath,
  locale,
  showGuideAd = false,
}: {
  tool: VerseToolMeta;
  hubTitle: string;
  hubPath: string;
  locale: AppLocale;
  showGuideAd?: boolean;
}) {
  const hi = locale === "hi";
  const lang = hi ? 1 : 0;
  const info = hubInfo[tool.hub] ?? hubInfo.lifestyle;
  const details = await loadDetails(tool);
  const guide = getToolGuide(tool.slug);
  const fields = Array.isArray(details.fields) ? details.fields : [];
  const defaults: Record<string, string | number | boolean> = {};
  for (const f of fields) defaults[f.id] = f.defaultValue;

  const direction = fields.find((f) => f.id === "dir" && f.type === "select");
  const input = fields.find((f) => f.id === "val" && f.type === "number");
  const isConversion =
    fields.length === 2 &&
    !!input &&
    !!direction?.options?.some((o) => o.value === "forward") &&
    !!direction?.options?.some((o) => o.value === "reverse");

  const conversionRows: { from: string; to: string }[] = [];
  let fromUnit = "";
  let toUnit = "";
  if (isConversion && input) {
    const label = direction?.options?.find((o) => o.value === "forward")?.label ?? "";
    [fromUnit, toUnit] = label.split(" → ");
    const defaultNumber = Number(input.defaultValue);
    const samples = [...new Set([defaultNumber, 1, 10, 100].filter(Number.isFinite))];
    for (const sample of samples) {
      const out = run(details, { ...defaults, val: sample, dir: "forward" });
      if (out) conversionRows.push({ from: `${sample} ${fromUnit}`, to: short(out.metrics[0].value) });
    }
  }

  const example = !tool.examples?.length && !isConversion ? run(details, defaults) : null;
  const formula = !tool.formula ? details.formula : undefined;
  const keywords = [...new Set((tool.keywords ?? []).map((k) => k.trim()).filter(Boolean))].slice(0, 8);

  const steps: string[] = [];
  if (isConversion) {
    steps.push(
      hi ? `ऊपर दिए गए टूल में ${fromUnit} में अपना मान दर्ज करें।` : `Enter your value in ${fromUnit} in the tool above.`,
      hi ? `${fromUnit} → ${toUnit} या उलटी रूपांतरण दिशा चुनें।` : `Choose ${fromUnit} → ${toUnit}, or select the reverse conversion direction.`,
      hi ? "परिणाम पढ़ें और उसे कॉपी करते समय इकाई भी साथ रखें।" : "Read the result and keep the unit with it when you copy or share the value."
    );
  } else if (fields.length) {
    steps.push(
      hi
        ? `ऊपर दिए गए टूल में ये इनपुट भरें: ${fields.slice(0, 6).map((f) => f.label).join(", ")}।`
        : `Fill in the inputs in the tool above: ${fields.slice(0, 6).map((f) => f.label).join(", ")}.`,
      hi ? "प्रत्येक मान की इकाई और चुने गए विकल्प जाँचें।" : "Check the unit of each value and review any selected options.",
      hi ? "दिखाए गए परिणाम पढ़ें और अलग-अलग मानों के साथ तुलना करें।" : "Read the displayed result, then change the inputs to compare different scenarios."
    );
  } else if (details.inputLabel) {
    steps.push(
      hi ? `ऊपर दिए गए टूल में “${details.inputLabel}” दर्ज करें।` : `Enter or paste your content into “${details.inputLabel}” in the tool above.`,
      details.secondaryInputLabel
        ? hi ? `आवश्यकता होने पर “${details.secondaryInputLabel}” और अन्य विकल्प भरें।` : `Complete “${details.secondaryInputLabel}” and adjust the available options as needed.`
        : hi ? "अपनी आवश्यकता के अनुसार उपलब्ध विकल्प चुनें।" : "Adjust the available options to match what you need.",
      hi ? "आउटपुट जाँचें और उपयोग करने से पहले उसकी समीक्षा करें।" : "Review the output before copying, downloading, or sharing it."
    );
  } else {
    steps.push(
      hi ? "ऊपर दिए गए टूल में आवश्यक जानकारी दर्ज करें या फ़ाइल चुनें।" : "Enter the required information or choose a file in the tool above.",
      hi ? "अपनी आवश्यकता के अनुसार उपलब्ध विकल्प चुनें।" : "Choose the options that match your task.",
      hi ? "परिणाम की समीक्षा करें और आवश्यकता होने पर उसे सहेजें या साझा करें।" : "Review the result, then save or share it if needed."
    );
  }

  const tips = [...info.tips];
  if (isConversion) {
    tips.unshift([
      `Make sure your starting value is in ${fromUnit}. To convert back from ${toUnit}, switch the conversion direction.`,
      `सुनिश्चित करें कि शुरुआती मान ${fromUnit} में है। ${toUnit} से वापस बदलने के लिए रूपांतरण की दिशा बदलें।`,
    ]);
  }

  const resources = [
    { href: hubPath, label: hi ? `${hubTitle} के सभी टूल` : `Browse all ${hubTitle} tools` },
    ...info.links
      .filter((l) => l.href !== hubPath)
      .map((l) => ({ href: l.href, label: hi ? l.hi : l.label })),
    { href: "/tools/all", label: hi ? "सभी टूल देखें" : "Explore all tools" },
  ];

  return (
    <div className="space-y-5 sm:space-y-7" data-tool-detailed-guide>
      <section className={box}>
        <div className="mb-4 flex items-center gap-3">
          <BookOpen className="size-5 shrink-0 text-primary" aria-hidden="true" />
          <h2 className={heading}>{hi ? `${tool.title} के बारे में` : `About ${tool.title}`}</h2>
        </div>
        <div className="space-y-3">
          <p className={prose}>{guide && !hi ? guide.intro : tool.description}</p>
          <p className={prose}>{info.context[lang]}</p>
        </div>
        {keywords.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-semibold text-foreground">{hi ? "संबंधित विषय" : "Related topics"}</h3>
            <ul className="flex flex-wrap gap-2">
              {keywords.map((keyword) => (
                <li key={keyword} className="rounded-full border border-border/70 bg-muted/40 px-3 py-1 text-xs text-foreground sm:text-sm">
                  {keyword}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className={box}>
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
            <ListChecks className="size-5" />
          </span>
          <h2 className={heading}>{hi ? "इस टूल का उपयोग कैसे करें" : `How to use ${tool.title}`}</h2>
        </div>
        <ol className="space-y-3">
          {steps.map((step, i) => (
            <li key={i} className="flex gap-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-foreground">{i + 1}</span>
              <span className={prose}>{step}</span>
            </li>
          ))}
        </ol>

        {fields.length > 0 && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-border/70">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{hi ? "इनपुट का विवरण" : "Input details"}</caption>
              <thead className="bg-muted/50">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">{hi ? "इनपुट" : "Input"}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{hi ? "शुरुआती मान" : "Starting value"}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{hi ? "विवरण" : "Details"}</th>
                </tr>
              </thead>
              <tbody>
                {fields.slice(0, 10).map((f) => {
                  const range =
                    f.min !== undefined && f.max !== undefined && Math.abs(f.min) >= 1e9 && Math.abs(f.max) >= 1e9
                      ? hi ? "संख्या दर्ज करें" : "Enter a numeric value"
                      : f.min !== undefined && f.max !== undefined
                      ? `${f.min.toLocaleString("en-US")} – ${f.max.toLocaleString("en-US")}`
                      : f.min !== undefined
                        ? `${hi ? "न्यूनतम" : "Minimum"} ${f.min.toLocaleString("en-US")}`
                        : f.max !== undefined
                          ? `${hi ? "अधिकतम" : "Maximum"} ${f.max.toLocaleString("en-US")}`
                          : "";
                  const extra = f.options?.length
                    ? short(f.options.slice(0, 5).map((o) => o.label).join(", ") + (f.options.length > 5 ? ", …" : ""))
                    : range;
                  return (
                    <tr key={f.id} className="border-t border-border/70">
                      <th scope="row" className="px-4 py-3 font-medium text-foreground">{f.label}</th>
                      <td className="px-4 py-3 text-muted-foreground">{fieldValue(f, f.defaultValue, hi)}</td>
                      <td className="px-4 py-3 text-muted-foreground">{extra || (f.type === "number" ? (hi ? "संख्या" : "Number") : hi ? "इनपुट" : "Input")}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showGuideAd && <InlineDisplayAd placement="tool-guide-break" />}

      {(conversionRows.length > 0 || example || formula) && (
        <section className={box}>
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
              <Calculator className="size-5" />
            </span>
            <h2 className={heading}>
              {conversionRows.length > 0
                ? hi ? "रूपांतरण के उदाहरण" : "Conversion examples"
                : hi ? "उदाहरण और गणना" : "Example and calculation"}
            </h2>
          </div>
          {formula && <p className="mb-4 rounded-xl border bg-muted/30 px-4 py-3 font-mono text-sm [overflow-wrap:anywhere]">{formula}</p>}
          {conversionRows.length > 0 && (
            <div className="overflow-x-auto rounded-2xl border border-border/70">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">{fromUnit}</th>
                    <th scope="col" className="px-4 py-3 font-semibold">{toUnit}</th>
                  </tr>
                </thead>
                <tbody>
                  {conversionRows.map((row) => (
                    <tr key={row.from} className="border-t border-border/70">
                      <td className="px-4 py-3">{row.from}</td>
                      <td className="px-4 py-3 font-medium">{row.to}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {example && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-muted/30 p-4">
                <h3 className="mb-3 font-semibold">{hi ? "उदाहरण के इनपुट" : "Example inputs"}</h3>
                <dl className="space-y-2 text-sm">
                  {fields.slice(0, 8).map((f) => (
                    <div key={f.id} className="flex flex-wrap justify-between gap-2">
                      <dt className="text-muted-foreground">{f.label}</dt>
                      <dd className="font-medium [overflow-wrap:anywhere]">{fieldValue(f, f.defaultValue, hi)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className="rounded-2xl bg-muted/30 p-4">
                <h3 className="mb-3 font-semibold">{hi ? "उदाहरण के परिणाम" : "Example results"}</h3>
                <dl className="space-y-2 text-sm">
                  {example.metrics.slice(0, 6).map((m, i) => (
                    <div key={i} className="flex flex-wrap justify-between gap-2">
                      <dt className="text-muted-foreground">{m.label}</dt>
                      <dd className="font-medium [overflow-wrap:anywhere]">{short(m.value)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              {example.note && <p className={`${prose} sm:col-span-2`}>{short(example.note, 500)}</p>}
            </div>
          )}
        </section>
      )}

      {guide && !hi && (
        <section className={box}>
          <div className="mb-4 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
              <FileText className="size-5" />
            </span>
            <h2 className={heading}>{hi ? "विस्तृत गाइड" : "Detailed guide"}</h2>
          </div>
          <div className="space-y-5">
            {guide.sections.map((section) => (
              <div key={section.heading} className="space-y-2">
                <h3 className="text-lg font-semibold">{section.heading}</h3>
                {section.paragraphs.map((p, i) => <p key={i} className={prose}>{p}</p>)}
                {section.bullets?.length ? (
                  <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
                    {section.bullets.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className={box}>
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
            <Lightbulb className="size-5" />
          </span>
          <h2 className={heading}>{hi ? "सही परिणाम के लिए सुझाव" : "Tips for checking your results"}</h2>
        </div>
        <ul className="space-y-3">
          {tips.map((tip, i) => (
            <li key={i} className="flex gap-3">
              <CheckCircle2 className="mt-1 size-4 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
              <span className={prose}>{tip[lang]}</span>
            </li>
          ))}
        </ul>
        <p className={`${prose} mt-4`}>
          {tool.processing === "server"
            ? hi ? "यह टूल अनुरोध पूरा करने के लिए सर्वर का उपयोग करता है।" : "This tool uses a server to process your request."
            : hi ? "इस टूल की गणना आपके ब्राउज़र में होती है।" : "This tool processes your inputs locally in your browser."}
        </p>
      </section>

      {showGuideAd && <BandAd compact placement="tool-mobile-guide-break" className="xl:hidden" />}

      <section className="min-w-0 overflow-hidden rounded-[1.75rem] border border-[#e5d9c7] bg-card shadow-[0_18px_50px_-28px_rgba(73,52,28,0.35)] dark:border-white/10 dark:shadow-[0_18px_50px_-28px_rgba(0,0,0,0.8)]">
        <div className="flex items-center gap-3.5 border-b border-[#eadfce] bg-gradient-to-r from-[hsl(var(--saffron)/0.16)] via-[#faf7f1] to-card px-5 py-5 sm:gap-4 sm:px-7 sm:py-6 dark:border-white/10 dark:via-card">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md ring-1 ring-black/5 sm:size-12 dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Compass className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              {hi ? "और खोजें" : "Discover more"}
            </p>
            <h2 className={heading}>{hi ? "संबंधित श्रेणियाँ और संसाधन" : "Related categories and resources"}</h2>
          </div>
        </div>
        <ul className="grid gap-3 p-4 sm:grid-cols-2 sm:p-6">
          {resources.map((r) => {
            const all = r.href === "/tools/all";
            return (
              <li key={r.href} className={all ? "min-w-0 sm:col-span-2" : "min-w-0"}>
                <Link
                  href={withLocalePrefix(r.href, locale)}
                  prefetch={false}
                  className={
                    all
                      ? "group flex h-full min-h-[4.5rem] flex-nowrap items-center gap-3 rounded-2xl border border-[#20212b] bg-gradient-to-r from-[#20212b] to-[#34313a] p-3.5 text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-14px_rgba(32,33,43,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transform-none motion-reduce:transition-none dark:border-white/15"
                      : "group flex h-full min-h-[4.5rem] flex-nowrap items-center gap-3 rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] p-3.5 shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] hover:shadow-[0_10px_24px_-14px_rgba(112,76,32,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:transform-none motion-reduce:transition-none dark:border-white/10 dark:from-white/[0.05] dark:to-white/[0.02] dark:hover:border-[#d8b98e]/50"
                  }
                >
                  <span
                    className={
                      all
                        ? "grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/10 text-[#f4c98d]"
                        : "grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] transition-colors group-hover:bg-[#20212b] group-hover:text-[#f4c98d] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995] dark:group-hover:bg-[#f0c992] dark:group-hover:text-[#20212b]"
                    }
                    aria-hidden="true"
                  >
                    {all ? <LayoutGrid className="size-[18px]" /> : r.href === "/tools/india" ? <Landmark className="size-[18px]" /> : <ToolRelatedIcon href={r.href} className="size-[18px]" />}
                  </span>
                  <span className={`min-w-0 flex-1 text-sm font-semibold leading-snug [overflow-wrap:anywhere] ${all ? "text-white" : "text-foreground"}`}>
                    {r.label}
                  </span>
                  <ArrowRight
                    className={`size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none ${all ? "text-[#f4c98d]" : "text-muted-foreground/70 group-hover:text-foreground"}`}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
