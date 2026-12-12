import { numberToHindiWords, numberToIndianWords } from "./india-tools";

export interface RegionalLanguageMeta {
  code: string;
  nameEn: string;
  nativeName: string;
  script: string;
  unicodeRange: string;
  sampleGreeting: string;
  readiness: "active" | "planned";
  notes: string;
}

export const REGIONAL_LANGUAGES: RegionalLanguageMeta[] = [
  {
    code: "hi",
    nameEn: "Hindi",
    nativeName: "हिन्दी",
    script: "Devanagari",
    unicodeRange: "U+0900–U+097F",
    sampleGreeting: "नमस्ते भारत",
    readiness: "active",
    notes: "Transliteration, virtual keyboard, Kruti Dev ↔ Unicode, voice typing, TTS, word counter, letters & number words active.",
  },
  {
    code: "mr",
    nameEn: "Marathi",
    nativeName: "मराठी",
    script: "Devanagari (Balbodh)",
    unicodeRange: "U+0900–U+097F",
    sampleGreeting: "नमस्कार महाराष्ट्र",
    readiness: "active",
    notes: "Devanagari keyboard + phonetic transliteration shared with Hindi; Marathi-specific letter templates still expanding.",
  },
  {
    code: "gu",
    nameEn: "Gujarati",
    nativeName: "ગુજરાતી",
    script: "Gujarati",
    unicodeRange: "U+0A80–U+0AFF",
    sampleGreeting: "નમસ્તે ગુજરાત",
    readiness: "planned",
    notes: "Script registry ready; keyboard & phonetic transliteration queued for Phase 2 localization verification.",
  },
  {
    code: "bn",
    nameEn: "Bengali",
    nativeName: "বাংলা",
    script: "Bengali–Assamese",
    unicodeRange: "U+0980–U+09FF",
    sampleGreeting: "নমস্কার বাংলা",
    readiness: "planned",
    notes: "Script registry ready; Avro-compatible phonetic mapping queued.",
  },
  {
    code: "pa",
    nameEn: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    script: "Gurmukhi",
    unicodeRange: "U+0A00–U+0A7F",
    sampleGreeting: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ",
    readiness: "planned",
    notes: "Gurmukhi script support planned with AnmolLipi/Raavi conversion.",
  },
  {
    code: "ta",
    nameEn: "Tamil",
    nativeName: "தமிழ்",
    script: "Tamil",
    unicodeRange: "U+0B80–U+0BFF",
    sampleGreeting: "வணக்கம் தமிழ்நாடு",
    readiness: "planned",
    notes: "Tamil99 & phonetic typing support planned.",
  },
  {
    code: "te",
    nameEn: "Telugu",
    nativeName: "తెలుగు",
    script: "Telugu",
    unicodeRange: "U+0C00–U+0C7F",
    sampleGreeting: "నమస్కారం",
    readiness: "planned",
    notes: "Telugu phonetic & Anu-to-Unicode support planned.",
  },
  {
    code: "kn",
    nameEn: "Kannada",
    nativeName: "ಕನ್ನಡ",
    script: "Kannada",
    unicodeRange: "U+0C80–U+0CFF",
    sampleGreeting: "ನಮಸ್ಕಾರ ಕರ್ನಾಟಕ",
    readiness: "planned",
    notes: "Nudi/Baraha to Unicode & phonetic typing planned.",
  },
  {
    code: "ml",
    nameEn: "Malayalam",
    nativeName: "മലയാളം",
    script: "Malayalam",
    unicodeRange: "U+0D00–U+0D7F",
    sampleGreeting: "നമസ്കാരം",
    readiness: "planned",
    notes: "Mozhi/ISM to Unicode support planned.",
  },
  {
    code: "or",
    nameEn: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    script: "Odia",
    unicodeRange: "U+0B00–U+0B7F",
    sampleGreeting: "ନମସ୍କାର ଓଡ଼ିଶା",
    readiness: "planned",
    notes: "Akruti to Unicode & phonetic typing planned.",
  },
  {
    code: "ur",
    nameEn: "Urdu",
    nativeName: "اردو",
    script: "Perso-Arabic (Nastaliq)",
    unicodeRange: "U+0600–U+06FF",
    sampleGreeting: "آداب",
    readiness: "planned",
    notes: "RTL layout & InPage-to-Unicode support planned.",
  },
];

const WORD_OVERRIDES: Record<string, string> = {
  namaste: "नमस्ते",
  namaskar: "नमस्कार",
  bharat: "भारत",
  india: "इंडिया",
  hindi: "हिन्दी",
  contentverse: "कंटेंटवर्स",
  kya: "क्या",
  kyon: "क्यों",
  kaise: "कैसे",
  kahan: "कहाँ",
  main: "मैं",
  mein: "में",
  hum: "हम",
  aap: "आप",
  tum: "तुम",
  hai: "है",
  hain: "हैं",
  tha: "था",
  the: "थे",
  thi: "थी",
  aur: "और",
  ya: "या",
  nahi: "नहीं",
  nahin: "नहीं",
  haan: "हाँ",
  dhanyawad: "धन्यवाद",
  dhanyavaad: "धन्यवाद",
  shukriya: "शुक्रिया",
  kripaya: "कृपया",
  swagat: "स्वागत",
  suprabhat: "सुप्रभात",
  shubh: "शुभ",
  ratree: "रात्रि",
  sarkar: "सरकार",
  sarkari: "सरकारी",
  pariksha: "परीक्षा",
  shiksha: "शिक्षा",
  vidyalaya: "विद्यालय",
  pradhanmantri: "प्रधानमंत्री",
  mahodaya: "महोदय",
  seva: "सेवा",
  patra: "पत्र",
  avedan: "आवेदन",
  desh: "देश",
  gaon: "गाँव",
  shahar: "शहर",
  samay: "समय",
  aaj: "आज",
  kal: "कल",
  subah: "सुबह",
  shaam: "शाम",
  paani: "पानी",
  rupaye: "रुपये",
  paisa: "पैसा",
  dost: "दोस्त",
  parivar: "परिवार",
  gyan: "ज्ञान",
  vigyan: "विज्ञान",
  pradesh: "प्रदेश",
  uttar: "उत्तर",
  madhya: "मध्य",
  maharashtra: "महाराष्ट्र",
  delhi: "दिल्ली",
  mumbai: "मुंबई",
  jaipur: "जयपुर",
  lucknow: "लखनऊ",
  // High-frequency exam / office / daily Hindi
  adhikari: "अधिकारी",
  karyalaya: "कार्यालय",
  anurodh: "अनुरोध",
  suchna: "सूचना",
  praman: "प्रमाण",
  pramanpatra: "प्रमाणपत्र",
  aavedan: "आवेदन",
  niyukti: "नियुक्ति",
  vetan: "वेतन",
  bhatta: "भत्ता",
  chutti: "छुट्टी",
  avkash: "अवकाश",
  swasthya: "स्वास्थ्य",
  suraksha: "सुरक्षा",
  nyay: "न्याय",
  samvidhan: "संविधान",
  loksabha: "लोकसभा",
  rajyasabha: "राज्यसभा",
  vidhansabha: "विधानसभा",
  panchayat: "पंचायत",
  nagar: "नगर",
  nigam: "निगम",
  yojana: "योजना",
  vikas: "विकास",
  shramik: "श्रमिक",
  kisan: "किसान",
  vyapar: "व्यापार",
  udyog: "उद्योग",
  bank: "बैंक",
  khata: "खाता",
  passbook: "पासबुक",
  aadhaar: "आधार",
  pan: "पैन",
  gst: "जीएसटी",
  invoice: "इनवॉइस",
  bill: "बिल",
  receipt: "रसीद",
  chalan: "चालान",
  javab: "जवाब",
  prashna: "प्रश्न",
  abhyas: "अभ्यास",
  lakshya: "लक्ष्य",
  safalta: "सफलता",
  mehnat: "मेहनत",
  discipline: "अनुशासन",
  anushasan: "अनुशासन",
  namaskar_maharashtra: "नमस्कार महाराष्ट्र",
  marathi: "मराठी",
  pune: "पुणे",
  nagpur: "नागपुर",
  kolhapur: "कोल्हापुर",
  satara: "सातारा",
  nashik: "नाशिक",
  aurangabad: "औरंगाबाद",
};

const CONSONANTS: Array<[string, string]> = [
  ["ksh", "क्ष"],
  ["gya", "ज्ञ"],
  ["chh", "छ"],
  ["shh", "ष"],
  ["kh", "ख"],
  ["gh", "घ"],
  ["ng", "ङ"],
  ["ch", "च"],
  ["jh", "झ"],
  ["ny", "ञ"],
  ["th", "थ"],
  ["dh", "ध"],
  ["ph", "फ"],
  ["bh", "भ"],
  ["sh", "श"],
  ["tr", "त्र"],
  ["k", "क"],
  ["g", "ग"],
  ["c", "च"],
  ["j", "ज"],
  ["t", "त"],
  ["d", "द"],
  ["n", "न"],
  ["p", "प"],
  ["f", "फ़"],
  ["b", "ब"],
  ["m", "म"],
  ["y", "य"],
  ["r", "र"],
  ["l", "ल"],
  ["v", "व"],
  ["w", "व"],
  ["s", "स"],
  ["h", "ह"],
  ["q", "क़"],
  ["z", "ज़"],
  ["x", "क्स"],
];

const STANDALONE_VOWELS: Array<[string, string]> = [
  ["aa", "आ"],
  ["ai", "ऐ"],
  ["au", "औ"],
  ["ee", "ई"],
  ["oo", "ऊ"],
  ["ri", "ऋ"],
  ["a", "अ"],
  ["i", "इ"],
  ["u", "उ"],
  ["e", "ए"],
  ["o", "ओ"],
];

const MATRAS: Array<[string, string]> = [
  ["aa", "ा"],
  ["ai", "ै"],
  ["au", "ौ"],
  ["ee", "ी"],
  ["oo", "ू"],
  ["a", ""],
  ["i", "ि"],
  ["u", "ु"],
  ["e", "े"],
  ["o", "ो"],
];

function transliterateWord(rawWord: string): string {
  const lower = rawWord.toLowerCase();
  if (!/^[a-z]+$/.test(lower)) return rawWord;
  if (WORD_OVERRIDES[lower]) return WORD_OVERRIDES[lower];

  let out = "";
  let i = 0;

  while (i < lower.length) {
    // Handle nasalization before consonant or end of word (`n` / `m` after vowel)
    const cons = CONSONANTS.find(([rom]) => lower.startsWith(rom, i));
    if (cons) {
      const [cRom, cDev] = cons;
      i += cRom.length;

      // Special case: `n` at end of word after vowel often represents anusvara (`ं`)
      const matra = MATRAS.find(([vRom]) => lower.startsWith(vRom, i));
      if (matra) {
        const [vRom, vMatra] = matra;
        out += cDev + vMatra;
        i += vRom.length;
      } else if (i < lower.length) {
        // Consonant cluster: check if next is another consonant
        const nextCons = CONSONANTS.find(([rom]) => lower.startsWith(rom, i));
        if (nextCons && (cRom === "n" || cRom === "m") && !["n", "m"].includes(nextCons[0])) {
          // Replace trailing `n`/`m` consonant with anusvara when followed by a consonant
          out += "ं";
        } else if (nextCons) {
          out += cDev + "्";
        } else {
          out += cDev;
        }
      } else {
        out += cDev;
      }
      continue;
    }

    const vowel = STANDALONE_VOWELS.find(([rom]) => lower.startsWith(rom, i));
    if (vowel) {
      out += vowel[1];
      i += vowel[0].length;
      continue;
    }

    out += rawWord[i];
    i += 1;
  }

  return out;
}

/** Transliterate Roman/Hinglish text into Devanagari Hindi locally in the browser. */
export function transliterateEnglishToHindi(input: string): string {
  return input.replace(/[A-Za-z]+|\d+/g, (token) => {
    if (/^\d+$/.test(token)) return token;
    return transliterateWord(token);
  });
}

export interface HindiTextStats {
  words: number;
  hindiWords: number;
  graphemes: number;
  graphemesNoSpace: number;
  codePoints: number;
  sentences: number;
  paragraphs: number;
  devanagariPct: number;
}

/** Count Devanagari words, grapheme-cluster characters, sentences & paragraphs accurately. */
export function analyzeHindiText(text: string): HindiTextStats {
  const trimmed = text.trim();
  if (!trimmed) {
    return {
      words: 0,
      hindiWords: 0,
      graphemes: 0,
      graphemesNoSpace: 0,
      codePoints: 0,
      sentences: 0,
      paragraphs: 0,
      devanagariPct: 0,
    };
  }

  const hasSegmenter = typeof Intl !== "undefined" && "Segmenter" in Intl;
  let graphemes = 0;
  let graphemesNoSpace = 0;
  if (hasSegmenter) {
    const seg = new Intl.Segmenter("hi", { granularity: "grapheme" });
    for (const part of seg.segment(text)) {
      graphemes++;
      if (!/^\s+$/.test(part.segment)) graphemesNoSpace++;
    }
  } else {
    const chars = Array.from(text);
    graphemes = chars.length;
    graphemesNoSpace = chars.filter((c) => !/\s/.test(c)).length;
  }

  const wordTokens = trimmed.split(/\s+/).filter(Boolean);
  const hindiWords = wordTokens.filter((w) => /[\u0900-\u097F]/.test(w)).length;
  const sentences = trimmed
    .split(/[।॥.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean).length;
  const paragraphs = trimmed
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  const devChars = (text.match(/[\u0900-\u097F]/g) ?? []).length;
  const nonSpaceChars = text.replace(/\s+/g, "").length;
  const devanagariPct = nonSpaceChars > 0 ? Math.round((devChars / nonSpaceChars) * 100) : 0;

  return {
    words: wordTokens.length,
    hindiWords,
    graphemes,
    graphemesNoSpace,
    codePoints: Array.from(text).length,
    sentences,
    paragraphs,
    devanagariPct,
  };
}

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export function formatHindiText(
  text: string,
  options: {
    fixViramSpacing?: boolean;
    periodToViram?: boolean;
    digits?: "keep" | "to-devanagari" | "to-western";
    collapseSpaces?: boolean;
  },
): string {
  let out = text.replace(/\r\n/g, "\n");
  if (options.collapseSpaces) {
    out = out
      .split("\n")
      .map((line) => line.replace(/[ \t]{2,}/g, " ").trim())
      .join("\n");
  }
  if (options.periodToViram) {
    out = out.replace(/([\u0900-\u097F])\s*\.(?=\s|$)/g, "$1।");
  }
  if (options.fixViramSpacing) {
    out = out.replace(/\s+([।॥,?!])/g, "$1");
    out = out.replace(/([।॥])([^\s\n"”’)])/g, "$1 $2");
  }
  if (options.digits === "to-devanagari") {
    out = out.replace(/[0-9]/g, (d) => DEVANAGARI_DIGITS[Number(d)]);
  } else if (options.digits === "to-western") {
    out = out.replace(/[०-९]/g, (d) => String(DEVANAGARI_DIGITS.indexOf(d)));
  }
  return out;
}

export function checkHindiGrammarHints(text: string): string[] {
  const hints: string[] = [];
  if (!text.trim()) return hints;

  if (/\s+।/.test(text)) {
    hints.push("पूर्ण विराम (।) से ठीक पहले अनावश्यक स्पेस न दें (उदा. 'जाता है।' लिखें, 'जाता है ।' नहीं)।");
  }
  if (/[\u0900-\u097F]\s*\.\s*($|\n)/m.test(text)) {
    hints.push("हिन्दी वाक्यों के अंत में अंग्रेज़ी डॉट (.) के स्थान पर पूर्ण विराम (।) का प्रयोग करें।");
  }
  if (/के\s+लिये/.test(text)) {
    hints.push("मानक आधुनिक वर्तनी में 'के लिये' के स्थान पर 'के लिए' अधिक प्रचलित है।");
  }
  if (/नहिं|नही\b/.test(text)) {
    hints.push("'नही' के स्थान पर अनुस्वार सहित 'नहीं' लिखें।");
  }
  if (/मे\b/.test(text)) {
    hints.push("यदि आपका आशय 'in' से है, तो 'मे' के स्थान पर 'में' (अनुस्वार सहित) लिखें।");
  }
  if (/\bमैं\b[^\n।?!]{0,40}\bहैं\b/.test(text)) {
    hints.push("'मैं' एकवचन कर्ता के साथ सामान्यतः 'हूँ' का प्रयोग होता है ('हैं' नहीं)।");
  }
  return hints;
}

export function convertAmountForCheque(amount: number): {
  englishCheque: string;
  hindiWords: string;
  formattedInr: string;
} {
  const safe = Number.isFinite(amount) && amount >= 0 ? amount : 0;
  const rupees = Math.floor(safe);
  const paise = Math.round((safe - rupees) * 100);
  const englishCheque = `${numberToIndianWords(rupees)} Rupees${paise ? ` and ${numberToIndianWords(paise)} Paise` : ""} Only`;
  const hindiWords = `${numberToHindiWords(rupees)} रुपये${paise ? ` ${numberToHindiWords(paise)} पैसे` : ""} मात्र`;
  const formattedInr = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(safe);
  return { englishCheque, hindiWords, formattedInr };
}

export type HindiDocKind =
  | "leave"
  | "formal"
  | "resignation"
  | "complaint"
  | "invitation"
  | "caption";

export function generateHindiDocument(
  kind: HindiDocKind,
  input: {
    recipient: string;
    sender: string;
    subject: string;
    details: string;
    dateStr: string;
  },
): string {
  const to = input.recipient.trim() || "प्रबंधक / प्रधानाचार्य महोदय";
  const from = input.sender.trim() || "प्रार्थी";
  const subj = input.subject.trim() || "आवश्यक सूचना / निवेदन";
  const body = input.details.trim() || "आवश्यक कार्य के कारण अनुरोध स्वीकार करने की कृपा करें।";
  const dt = input.dateStr.trim() || new Date().toISOString().slice(0, 10);

  switch (kind) {
    case "leave":
      return `सेवा में,\n${to}\n\nदिनांक: ${dt}\nविषय: ${subj || "अवकाश हेतु प्रार्थना पत्र"}\n\nमहोदय/महोदया,\nसविनय निवेदन है कि ${body} अतः मुझे निर्धारित अवधि के लिए अवकाश प्रदान करने की कृपा करें। इसके लिए मैं आपका आभारी रहूँगा/रहूँगी।\n\nधन्यवाद।\nभवदीय,\n${from}`;
    case "resignation":
      return `सेवा में,\n${to}\n\nदिनांक: ${dt}\nविषय: ${subj || "पद से त्यागपत्र (Resignation)"}\n\nमहोदय/महोदया,\nमैं आपको सूचित करना चाहता/चाहती हूँ कि ${body} इसलिए मैं अपने वर्तमान पद से त्यागपत्र दे रहा/रही हूँ। कृपया मेरा इस्तीफा स्वीकार कर कार्यमुक्ति (Relieving) की प्रक्रिया पूर्ण करें।\n\nआपके सहयोग के लिए धन्यवाद।\nभवदीय,\n${from}`;
    case "complaint":
      return `सेवा में,\n${to}\n\nदिनांक: ${dt}\nविषय: ${subj || "शिकायत निवारण हेतु आवेदन"}\n\nमहोदय/महोदया,\nमैं आपका ध्यान निम्नलिखित समस्या की ओर आकर्षित करना चाहता/चाहती हूँ: ${body} अनुरोध है कि इस विषय की शीघ्र जांच कर आवश्यक कार्रवाई करें।\n\nसधन्यवाद।\nप्रार्थी,\n${from}`;
    case "invitation":
      return `स्नेहिल निमंत्रण\n\nप्रिय ${to},\nहर्ष के साथ सूचित करते हुए अत्यंत प्रसन्नता हो रही है कि ${body}\nदिनांक: ${dt}\nआपकी गरिमामयी उपस्थिति हमारे कार्यक्रम की शोभा बढ़ाएगी। सपरिवार पधारने की कृपा करें।\n\nनिवेदक:\n${from}`;
    case "caption":
      return `${subj}\n\n${body}\n\n#ContentVerse #Hindi #India #Suvichar`;
    default:
      return `सेवा में,\n${to}\n\nदिनांक: ${dt}\nविषय: ${subj}\n\nमहोदय/महोदया,\nसविनय अनुरोध है कि ${body} कृपया इस संबंध में आवश्यक कार्यवाही करने का कष्ट करें।\n\nधन्यवाद।\nभवदीय,\n${from}`;
  }
}

export const DEVANAGARI_KEYBOARD_ROWS = {
  vowels: ["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ए", "ऐ", "ओ", "औ", "अं", "अः"],
  matras: ["ा", "ि", "ी", "ु", "ू", "ृ", "े", "ै", "ो", "ौ", "ं", "ँ", "ः", "्", "़"],
  consonants: [
    "क", "ख", "ग", "घ", "ङ",
    "च", "छ", "ज", "झ", "ञ",
    "ट", "ठ", "ड", "ढ", "ण",
    "त", "थ", "द", "ध", "न",
    "प", "फ", "ब", "भ", "म",
    "य", "र", "ल", "व", "श",
    "ष", "स", "ह", "क्ष", "त्र", "ज्ञ", "श्र",
  ],
  digitsAndPunct: ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९", "।", "॥", "₹"],
};
