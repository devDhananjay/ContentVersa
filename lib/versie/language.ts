import type { VersieLanguage, VersieMessage } from "./protocol";

const scripts: Array<[RegExp, string]> = [
  [/\p{Script=Bengali}/u, "bn-IN"], [/\p{Script=Tamil}/u, "ta-IN"],
  [/\p{Script=Telugu}/u, "te-IN"], [/\p{Script=Gujarati}/u, "gu-IN"],
  [/\p{Script=Gurmukhi}/u, "pa-IN"], [/\p{Script=Malayalam}/u, "ml-IN"],
  [/\p{Script=Kannada}/u, "kn-IN"], [/\p{Script=Hangul}/u, "ko-KR"],
  [/[\p{Script=Hiragana}\p{Script=Katakana}]/u, "ja-JP"],
  [/\p{Script=Arabic}/u, "ar"], [/\p{Script=Devanagari}/u, "hi-IN"],
];
const preferences: Array<[RegExp, string]> = [
  [/english|अंग्रेज़ी|अंग्रेजी/i, "en-IN"], [/hinglish|roman hindi/i, "hi-IN"],
  [/hindi|हिन्दी|हिंदी/i, "hi-IN"], [/marathi|मराठी/i, "mr-IN"], [/urdu|اردو/i, "ur-PK"],
  [/bengali|bangla|বাংলা/i, "bn-IN"], [/tamil|தமிழ்/i, "ta-IN"], [/telugu|తెలుగు/i, "te-IN"],
  [/gujarati|ગુજરાતી/i, "gu-IN"], [/punjabi|ਪੰਜਾਬੀ/i, "pa-IN"],
  [/malayalam|മലയാളം/i, "ml-IN"], [/kannada|ಕನ್ನಡ/i, "kn-IN"],
  [/spanish|español/i, "es-ES"], [/french|français/i, "fr-FR"], [/german|deutsch/i, "de-DE"],
  [/arabic|العربية/i, "ar"], [/japanese|日本語/i, "ja-JP"], [/korean|한국어/i, "ko-KR"],
  [/portuguese|português/i, "pt-BR"],
];
const latin: Array<[RegExp, string]> = [
  [/\b(kya|kaise|mujhe|batao|chahiye|krna|karna|samjhao|aap|hain)\b/i, "hi-IN"],
  [/\b(hola|gracias|puedo|cómo|qué|puedes)\b/i, "es-ES"],
  [/\b(bonjour|merci|comment|pourquoi|pouvez|peux)\b/i, "fr-FR"],
  [/\b(hallo|danke|kannst|bitte|erkläre)\b/i, "de-DE"],
  [/(?<!\p{L})(olá|obrigad[oa]|você|português)(?!\p{L})/iu, "pt-BR"],
];

export function detectVersieLanguage(text: string, selected: VersieLanguage, history: VersieMessage[] = []) {
  if (selected !== "auto") return selected === "hi" ? "hi-IN" : "en-IN";
  if (/\b(reply|answer|explain|respond|speak|lang(?:uage)?|batao|samjhao|bolo)\b|में (?:बताओ|समझाओ|जवाब)/i.test(text)) {
    const requested = preferences.find(([test]) => test.test(text));
    if (requested) return requested[1];
  }
  for (const candidate of [text, ...history.filter(m => m.role === "user").slice(-3).reverse().map(m => m.content)]) {
    const match = scripts.find(([test]) => test.test(candidate)) ?? latin.find(([test]) => test.test(candidate));
    if (match) return match[1];
    if (candidate.trim().split(/\s+/).length > 3) break;
  }
  return "en-IN";
}
