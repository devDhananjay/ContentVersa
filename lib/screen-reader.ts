export type ScreenReaderSettings = {
  highlightLandmarks: boolean;
  enhancedFocus: boolean;
  readableText: boolean;
  reduceMotion: boolean;
  readAloudOnFocus: boolean;
  autoReadOnNavigate: boolean;
  speechRate: number;
  textScale: 1 | 1.15 | 1.3;
  readingGuide: boolean;
  warmTint: boolean;
};

export const SCREEN_READER_STORAGE_KEY = "contentverse-screen-reader";

export const SPEECH_RATE_OPTIONS = [
  { value: 0.75, label: "Slow · 0.75x" },
  { value: 1, label: "Normal · 1x" },
  { value: 1.4, label: "Fast · 1.4x" },
] as const;

export const TEXT_SCALE_OPTIONS: { value: 1 | 1.15 | 1.3; label: string }[] = [
  { value: 1, label: "Normal" },
  { value: 1.15, label: "Large" },
  { value: 1.3, label: "XL" },
];

export const DEFAULT_SCREEN_READER_SETTINGS: ScreenReaderSettings = {
  highlightLandmarks: false,
  enhancedFocus: false,
  readableText: false,
  reduceMotion: false,
  readAloudOnFocus: false,
  autoReadOnNavigate: false,
  speechRate: 1,
  textScale: 1,
  readingGuide: false,
  warmTint: false,
};

const ALL_SR_CLASSES = [
  "sr-landmarks",
  "sr-enhanced-focus",
  "sr-readable-text",
  "sr-reduce-motion",
  "sr-read-aloud-focus",
  "sr-text-115",
  "sr-text-130",
];

export function loadScreenReaderSettings(): ScreenReaderSettings {
  if (typeof window === "undefined") return DEFAULT_SCREEN_READER_SETTINGS;

  try {
    const raw = localStorage.getItem(SCREEN_READER_STORAGE_KEY);
    if (!raw) return DEFAULT_SCREEN_READER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<ScreenReaderSettings>;
    return {
      highlightLandmarks:
        parsed.highlightLandmarks ?? DEFAULT_SCREEN_READER_SETTINGS.highlightLandmarks,
      enhancedFocus: parsed.enhancedFocus ?? DEFAULT_SCREEN_READER_SETTINGS.enhancedFocus,
      readableText: parsed.readableText ?? DEFAULT_SCREEN_READER_SETTINGS.readableText,
      reduceMotion: parsed.reduceMotion ?? DEFAULT_SCREEN_READER_SETTINGS.reduceMotion,
      readAloudOnFocus:
        parsed.readAloudOnFocus ?? DEFAULT_SCREEN_READER_SETTINGS.readAloudOnFocus,
      autoReadOnNavigate:
        parsed.autoReadOnNavigate ?? DEFAULT_SCREEN_READER_SETTINGS.autoReadOnNavigate,
      speechRate: parsed.speechRate ?? DEFAULT_SCREEN_READER_SETTINGS.speechRate,
      textScale:
        parsed.textScale === 1.15 || parsed.textScale === 1.3 ? parsed.textScale : 1,
      readingGuide: parsed.readingGuide ?? DEFAULT_SCREEN_READER_SETTINGS.readingGuide,
      warmTint: parsed.warmTint ?? DEFAULT_SCREEN_READER_SETTINGS.warmTint,
    };
  } catch {
    return DEFAULT_SCREEN_READER_SETTINGS;
  }
}

export function saveScreenReaderSettings(settings: ScreenReaderSettings) {
  if (typeof window === "undefined") return;
  localStorage.setItem(SCREEN_READER_STORAGE_KEY, JSON.stringify(settings));
}

export function applyScreenReaderSettings(settings: ScreenReaderSettings) {
  const root = document.documentElement;
  root.classList.remove(...ALL_SR_CLASSES);

  if (settings.highlightLandmarks) root.classList.add("sr-landmarks");
  if (settings.enhancedFocus) root.classList.add("sr-enhanced-focus");
  if (settings.readableText) root.classList.add("sr-readable-text");
  if (settings.reduceMotion) root.classList.add("sr-reduce-motion");
  if (settings.readAloudOnFocus) root.classList.add("sr-read-aloud-focus");
  if (settings.textScale === 1.15) root.classList.add("sr-text-115");
  if (settings.textScale === 1.3) root.classList.add("sr-text-130");
}

export function skipToMainContent() {
  const main = document.getElementById("main-content") ?? document.querySelector("main");
  if (!main) return false;

  if (!main.hasAttribute("tabindex")) {
    main.setAttribute("tabindex", "-1");
  }
  main.focus({ preventScroll: false });
  main.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}

export { describePageStructure } from "@/lib/a11y/content-reader";
