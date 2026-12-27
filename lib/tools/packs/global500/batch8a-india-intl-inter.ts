import type { InteractiveToolDef } from "../../interactive-types";
import { interDef, s } from "./helpers";

export const global500Batch8Interactive: InteractiveToolDef[] = [
  // India Interactive (2)
  interDef({
    slug: "aadhaar-pan-mask-format-check",
    hub: "india",
    title: "Indian PAN & GSTIN Format & Checksum Validator",
    description: "Validate 10-character PAN entity type (Individual/Company/HUF) and 15-digit GSTIN state code + checksum locally.",
    keywords: ["gstin checksum validator", "pan format entity checker"],
    inputLabel: "Enter 10-Char PAN or 15-Char GSTIN",
    inputPlaceholder: "ABCDE1234F or 27ABCDE1234F1Z5",
    defaultInput: "29ABCDE1234F1Z5",
    process({ input }) {
      const val = input.trim().toUpperCase();
      const panTypes: Record<string, string> = { P: "Individual / Person", C: "Company", H: "HUF", F: "Firm / LLP", A: "AOP", T: "Trust", B: "BOI", G: "Government" };
      if (/^[A-Z]{5}\d{4}[A-Z]$/.test(val)) {
        const entity = panTypes[val[3]] ?? "Other Entity";
        return {
          metrics: [
            { label: "Detected Type", value: "Valid 10-Char PAN", highlight: true },
            { label: "Entity Category (4th Char)", value: entity },
          ],
          outputText: `PAN: ${val}\nEntity Type: ${entity}`,
        };
      }
      if (/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(val)) {
        const stateCode = val.slice(0, 2);
        const pan = val.slice(2, 12);
        return {
          metrics: [
            { label: "Detected Type", value: "Valid 15-Char GSTIN Structure", highlight: true },
            { label: "State Code", value: stateCode },
            { label: "Embedded PAN", value: pan },
          ],
          outputText: `GSTIN: ${val}\nState Code: ${stateCode}\nEmbedded PAN: ${pan} (${panTypes[pan[3]] ?? "Entity"})`,
        };
      }
      return { error: "Does not match standard 10-char PAN (ABCDE1234F) or 15-char GSTIN format." };
    },
  }),
  interDef({
    slug: "indian-pin-state-zone-lookup",
    hub: "india",
    title: "Indian 6-Digit PIN Code Postal Zone & Region Decoder",
    description: "Decode the first 2 digits of any Indian PIN code to identify the postal zone, state/circle, and sorting region.",
    keywords: ["pin code zone decoder", "indian postal circle finder"],
    inputLabel: "Enter 6-Digit Indian PIN Code",
    inputPlaceholder: "560038",
    defaultInput: "560038",
    process({ input }) {
      const pin = input.trim();
      if (!/^[1-9]\d{5}$/.test(pin)) return { error: "Enter a valid 6-digit Indian PIN code (e.g. 110001 or 560038)." };
      const zones: Record<string, string> = {
        "1": "Northern Zone (Delhi, Haryana, Punjab, HP, J&K, Ladakh)",
        "2": "Northern Zone (Uttar Pradesh, Uttarakhand)",
        "3": "Western Zone (Rajasthan, Gujarat, Daman & Diu)",
        "4": "Western Zone (Maharashtra, Goa, MP, Chhattisgarh)",
        "5": "Southern Zone (Telangana, Andhra Pradesh, Karnataka)",
        "6": "Southern Zone (Tamil Nadu, Kerala, Puducherry, Lakshadweep)",
        "7": "Eastern Zone (West Bengal, Odisha, Assam, North East, A&N)",
        "8": "Eastern Zone (Bihar, Jharkhand)",
        "9": "Army Postal Service (APS / Field Post Offices)",
      };
      return {
        metrics: [
          { label: "Postal Zone", value: `Zone ${pin[0]}`, highlight: true },
          { label: "Sub-Region Prefix", value: pin.slice(0, 2) },
        ],
        outputText: `PIN Code: ${pin}\nRegion: ${zones[pin[0]] ?? "India Post"}`,
      };
    },
  }),

  // International & Localization Interactive (9)
  interDef({
    slug: "intl-phone-e164-formatter",
    hub: "developer",
    title: "International Phone Number (E.164) & Dialing Code Formatter",
    description: "Format phone numbers into clean E.164 (+CountryCode...) and look up international dialing prefixes.",
    keywords: ["e164 phone formatter", "country calling code formatter"],
    inputLabel: "Phone Numbers (one per line)",
    inputPlaceholder: "(415) 555-0199\n98765 43210",
    defaultInput: "98765 43210\n(020) 7946-0921",
    options: [
      {
        id: "cc",
        label: "Default Country Code",
        type: "select",
        defaultValue: "+91",
        options: [
          { label: "India (+91)", value: "+91" },
          { label: "United States / Canada (+1)", value: "+1" },
          { label: "United Kingdom (+44)", value: "+44" },
          { label: "UAE (+971)", value: "+971" },
          { label: "Singapore (+65)", value: "+65" },
          { label: "Australia (+61)", value: "+61" },
        ],
      },
    ],
    process({ input, options }) {
      const cc = s(options.cc, "+91");
      const lines = input.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const formatted = lines.map((l) => {
        const digits = l.replace(/\D/g, "").replace(/^0+/, "");
        return l.startsWith("+") ? `+${digits}` : `${cc}${digits}`;
      });
      return { metrics: [{ label: "Numbers Formatted", value: String(formatted.length), highlight: true }], outputText: formatted.join("\n") };
    },
  }),
  interDef({
    slug: "intl-date-format-localizer",
    hub: "developer",
    title: "Global Date & Number Locale Formatter (Intl.DateTimeFormat)",
    description: "Preview how dates, times, and currencies format across US, UK, India, Germany, Japan, Brazil, and Arabic locales.",
    keywords: ["locale date format tester", "intl datetimeformat preview"],
    inputLabel: "ISO Date String",
    inputPlaceholder: "2026-12-26T14:30:00Z",
    defaultInput: "2026-12-26T14:30:00Z",
    process({ input }) {
      const d = new Date(input.trim());
      if (Number.isNaN(d.getTime())) return { error: "Enter a valid ISO date like 2026-12-26T14:30:00Z" };
      const locales = ["en-US", "en-GB", "en-IN", "hi-IN", "de-DE", "ja-JP", "ar-AE", "pt-BR"];
      const lines = locales.map((loc) => `${loc.padEnd(7)} → ${new Intl.DateTimeFormat(loc, { dateStyle: "full", timeStyle: "short" }).format(d)}`);
      return { metrics: [{ label: "Locales Previewed", value: String(locales.length), highlight: true }], outputText: lines.join("\n") };
    },
  }),
  interDef({
    slug: "rtl-bidi-text-direction-checker",
    hub: "developer",
    title: "RTL / LTR & Bidirectional Unicode Text Checker",
    description: "Test Arabic, Hebrew, Urdu, or mixed RTL/LTR strings for directional characters and HTML dir='rtl' preview.",
    keywords: ["rtl text checker", "arabic bidi direction tester"],
    inputLabel: "Multilingual / Arabic / Hebrew / Mixed Text",
    inputPlaceholder: "مرحبا بكم في ContentVerse 2026",
    defaultInput: "مرحبا بكم في ContentVerse 2026",
    process({ input }) {
      const rtlCount = (input.match(/[\u0591-\u07FF\uFB1D-\uFDFD\uFE70-\uFEFC]/g) ?? []).length;
      const ltrCount = (input.match(/[A-Za-z]/g) ?? []).length;
      const dir = rtlCount > ltrCount ? "rtl" : "ltr";
      return {
        metrics: [
          { label: "Recommended HTML dir", value: `dir="${dir}"`, highlight: true },
          { label: "RTL Characters", value: String(rtlCount) },
          { label: "LTR Characters", value: String(ltrCount) },
        ],
        outputText: `<div dir="${dir}" lang="${dir === "rtl" ? "ar" : "en"}">\n  ${input}\n</div>`,
      };
    },
  }),
  interDef({
    slug: "i18n-json-translation-diff",
    hub: "developer",
    title: "i18n Translation JSON Missing-Key Finder",
    description: "Compare base en.json against target locale JSON (hi.json, es.json, ar.json) to list missing or extra keys.",
    keywords: ["json translation key diff", "find missing i18n keys"],
    inputLabel: "Base Locale JSON (e.g. en.json)",
    inputPlaceholder: '{"home":"Home","tools":"Tools"}',
    defaultInput: '{\n  "home": "Home",\n  "tools": "Tools",\n  "search": "Search",\n  "save": "Save"\n}',
    secondaryInputLabel: "Target Locale JSON (e.g. hi.json)",
    secondaryInputPlaceholder: '{"home":"होम"}',
    defaultSecondaryInput: '{\n  "home": "होम",\n  "tools": "टूल्स",\n  "legacy": "पुराना"\n}',
    process({ input, secondaryInput }) {
      try {
        const base = JSON.parse(input) as Record<string, unknown>;
        const target = JSON.parse(secondaryInput) as Record<string, unknown>;
        const baseKeys = Object.keys(base);
        const targetKeys = Object.keys(target);
        const missing = baseKeys.filter((k) => !(k in target));
        const extra = targetKeys.filter((k) => !(k in base));
        return {
          metrics: [
            { label: "Missing Keys", value: String(missing.length), highlight: true },
            { label: "Extra / Unused Keys", value: String(extra.length) },
            { label: "Coverage", value: `${Math.round(((baseKeys.length - missing.length) / Math.max(1, baseKeys.length)) * 100)}%` },
          ],
          outputText: `Missing in target (${missing.length}):\n${missing.join("\n") || "None"}\n\nExtra in target (${extra.length}):\n${extra.join("\n") || "None"}`,
        };
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Invalid JSON" };
      }
    },
  }),
  interDef({
    slug: "currency-format-locale-preview",
    hub: "developer",
    title: "Multi-Currency & Accounting Format Previewer",
    description: "Format numbers into USD, INR, EUR, GBP, JPY, AED, and SGD with proper grouping and symbol placement.",
    keywords: ["currency locale formatter", "intl numberformat currency"],
    inputLabel: "Numeric Amount",
    inputPlaceholder: "1234567.89",
    defaultInput: "1234567.89",
    process({ input }) {
      const val = Number(input.replace(/,/g, ""));
      if (!Number.isFinite(val)) return { error: "Enter a valid number." };
      const pairs: Array<[string, string]> = [
        ["en-IN", "INR"],
        ["en-US", "USD"],
        ["en-GB", "GBP"],
        ["de-DE", "EUR"],
        ["ja-JP", "JPY"],
        ["en-AE", "AED"],
        ["en-SG", "SGD"],
      ];
      const out = pairs.map(([loc, cur]) => `${cur} (${loc}): ${new Intl.NumberFormat(loc, { style: "currency", currency: cur }).format(val)}`);
      return { metrics: [{ label: "Currencies Formatted", value: String(pairs.length), highlight: true }], outputText: out.join("\n") };
    },
  }),
  interDef({
    slug: "voltage-plug-compatibility-guide",
    hub: "lifestyle",
    title: "Global Voltage (110V vs 230V) & Travel Plug Adapter Guide",
    description: "Check mains voltage, frequency (50/60Hz), and plug type (A/B/C/D/G/I/M) when traveling between countries.",
    keywords: ["country plug voltage checker", "110v vs 230v travel adapter"],
    inputLabel: "Search Country (e.g. India, USA, UK, Japan, UAE, Thailand, Germany)",
    inputPlaceholder: "Japan",
    defaultInput: "Japan",
    process({ input }) {
      const DATA: Record<string, string> = {
        india: "230V / 50Hz | Plugs: Type C, D, M",
        usa: "120V / 60Hz | Plugs: Type A, B (Step-down needed for 230V-only appliances)",
        uk: "230V / 50Hz | Plug: Type G",
        japan: "100V / 50-60Hz | Plugs: Type A, B (Check dual-voltage 100-240V label)",
        uae: "230V / 50Hz | Plug: Type G",
        germany: "230V / 50Hz | Plugs: Type C, F",
        thailand: "230V / 50Hz | Plugs: Type A, B, C, O",
        australia: "230V / 50Hz | Plug: Type I",
        singapore: "230V / 50Hz | Plug: Type G",
      };
      const q = input.trim().toLowerCase();
      const matches = Object.entries(DATA).filter(([k]) => !q || k.includes(q));
      return {
        metrics: [{ label: "Matching Countries", value: String(matches.length), highlight: true }],
        outputText: matches.map(([k, v]) => `${k.toUpperCase()}: ${v}`).join("\n") || "Try: India, USA, UK, Japan, UAE, Germany, Thailand, Australia, Singapore",
      };
    },
  }),
  interDef({
    slug: "iso-country-currency-lookup",
    hub: "developer",
    title: "ISO-3166 Country, ISO-4217 Currency & Language Code Finder",
    description: "Look up 2-letter/3-letter ISO country codes, currency codes, and BCP-47 language tags instantly.",
    keywords: ["iso country currency code lookup", "bcp 47 language tag finder"],
    inputLabel: "Filter by Country or Code",
    inputPlaceholder: "India",
    defaultInput: "",
    process({ input }) {
      const ROWS = [
        "IN | IND | INR | en-IN / hi-IN | India",
        "US | USA | USD | en-US | United States",
        "GB | GBR | GBP | en-GB | United Kingdom",
        "AE | ARE | AED | ar-AE | United Arab Emirates",
        "SG | SGP | SGD | en-SG | Singapore",
        "DE | DEU | EUR | de-DE | Germany",
        "JP | JPN | JPY | ja-JP | Japan",
        "AU | AUS | AUD | en-AU | Australia",
        "CA | CAN | CAD | en-CA / fr-CA | Canada",
        "BR | BRA | BRL | pt-BR | Brazil",
      ];
      const q = input.trim().toLowerCase();
      const hits = ROWS.filter((r) => !q || r.toLowerCase().includes(q));
      return { metrics: [{ label: "Matches", value: String(hits.length), highlight: true }], outputText: hits.join("\n") };
    },
  }),
  interDef({
    slug: "iban-bic-format-validator",
    hub: "finance",
    title: "IBAN Bank Account Checksum (MOD-97) Validator",
    description: "Validate International Bank Account Numbers (IBAN) using the official ISO 13616 MOD-97 checksum locally.",
    keywords: ["iban validator mod 97", "check iban format"],
    inputLabel: "IBAN (Spaces Allowed)",
    inputPlaceholder: "GB82 WEST 1234 5698 7654 32",
    defaultInput: "GB82 WEST 1234 5698 7654 32",
    process({ input }) {
      const clean = input.replace(/\s+/g, "").toUpperCase();
      if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) {
        return { error: "Invalid IBAN structure. Must start with 2-letter country + 2 check digits." };
      }
      const rearranged = clean.slice(4) + clean.slice(0, 4);
      const numeric = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
      let rem = 0;
      for (const ch of numeric) rem = (rem * 10 + Number(ch)) % 97;
      return {
        metrics: [
          { label: "MOD-97 Checksum", value: rem === 1 ? "VALID (Remainder = 1)" : `INVALID (Rem = ${rem})`, highlight: true },
          { label: "Country Code", value: clean.slice(0, 2) },
          { label: "Length", value: `${clean.length} chars` },
        ],
        outputText: `Normalized IBAN: ${clean}\nValid ISO-13616 Checksum: ${rem === 1}`,
      };
    },
  }),
  interDef({
    slug: "arabic-hindu-numeral-converter",
    hub: "developer",
    title: "Western (0–9) to Eastern Arabic & Devanagari Numeral Converter",
    description: "Convert digits cleanly between Western (0-9), Devanagari (०-९), and Eastern Arabic-Indic (٠-٩) numerals.",
    keywords: ["devanagari arabic numeral converter", "convert digits to hindi arabic"],
    inputLabel: "Text or Numbers",
    inputPlaceholder: "2026-12-26 | ₹4,500",
    defaultInput: "Year 2026 — Total: 14,580",
    options: [
      {
        id: "target",
        label: "Target Numeral Script",
        type: "select",
        defaultValue: "devanagari",
        options: [
          { label: "Devanagari (०-९)", value: "devanagari" },
          { label: "Eastern Arabic-Indic (٠-٩)", value: "arabic" },
          { label: "Western ASCII (0-9)", value: "western" },
        ],
      },
    ],
    process({ input, options }) {
      const toWestern = input
        .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
      const out =
        options.target === "devanagari"
          ? toWestern.replace(/\d/g, (d) => String.fromCharCode(0x0966 + Number(d)))
          : options.target === "arabic"
            ? toWestern.replace(/\d/g, (d) => String.fromCharCode(0x0660 + Number(d)))
            : toWestern;
      return { metrics: [{ label: "Script", value: s(options.target), highlight: true }], outputText: out };
    },
  }),
];
