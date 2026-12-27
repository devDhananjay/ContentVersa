export const VERSIE_RECORDING = "/audio/versie-demo.mp3";
export const VERSIE_GREETING_RECORDING = "/audio/versie-greeting.mp3";
export const VERSIE_GREETING = {
  en: "Hi! I'm Versie, your ContentVerse AI buddy. What can I help you with today?",
  hi: "नमस्ते दोस्तों! मैं हूँ वर्सी, आपका कॉन्टेंटवर्स ए आई बडी!",
};

// 30 RMS samples per second from the final MP3, encoded as base-36 digits.
const mouthEnvelope =
  "00000003lqqvunac06oqkfqg9803onf100000000akssqnnspeovi8ba7gmje400000pmi100hsi12mslke4hijoh2" +
  "8np9cd530lokqqropkbbrtk6da96000000000000000eoqqqpommjgecb98755300000009npnd0367gs90fwvm989" +
  "akzyte7c3bqqk7fdb300000000000000000mpnglke8ckmkhjnka000000000000000007hkwtf0arqpokj86csqhb" +
  "70iomohefhb600000000000000000000cnrvwwrri7788104uysg4136trqtmd465400tusk01798dxrprohdelf00" +
  "dnkd5bfa0000000000000000cgfhf578fmkrnvt70hnrtnd00000000000000000000fqxtbnzzwvpke7000000000" +
  "00009pxqedrlb00000000000000isp82005lwwutc0004gsqonh03oof24kmfkqo9239pplha2000000000000000";

const greetingEnvelope =
  "00000003kqptsmbd08oqjfpga904omf100000000ajstrnmroepxi9cb8flid400000olh100it" +
  "h13mrkke5hjinh27np9ee630knkrrqnokbbsuk6da9500000";

function interpolateEnvelope(envelope: string, seconds: number) {
  const frame = Math.max(0, seconds * 30);
  const index = Math.floor(frame);
  const value = Number.parseInt(envelope[index] ?? "0", 36);
  const next = Number.parseInt(envelope[index + 1] ?? "0", 36);
  return (value + (next - value) * (frame - index)) / 35;
}

export function versieMouthAt(seconds: number) {
  return interpolateEnvelope(mouthEnvelope, seconds);
}

export function versieGreetingMouthAt(seconds: number) {
  return interpolateEnvelope(greetingEnvelope, seconds);
}
