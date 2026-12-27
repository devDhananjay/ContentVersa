import { recordVersieMetrics } from "./metrics";
import { callOpenAIText } from "@/lib/ai/openai-text";
import { completeGeminiChat, streamGeminiChat } from "@/lib/ai/gemini";
import { respondToHelpChat } from "@/lib/help/chat-respond";
import { runVersieCalculator } from "./calculators";
import { currentVersieTool, getVersieKnowledge, isVersieContentSearch, toolReference } from "./knowledge";
import { getVersieLiveData } from "./live-data";
import { getVersiePublicSearch, getVersieSiteAnswer } from "./site-answers";
import { recommendToolsForTask } from "@/lib/tools/task-intent";
import { detectVersieLanguage } from "./language";
import { VERSIE_SYSTEM_PROMPT } from "./prompt";
import { isVersieLink, type VersieAttachment, type VersieLanguage, type VersieMessage, type VersieReply } from "./protocol";

type Input = {
  message: string;
  history?: VersieMessage[];
  pagePath?: string;
  language: VersieLanguage;
  attachment?: VersieAttachment;
  dictated?: boolean;
  track?: (work: () => Promise<void>) => void;
};

const conversationHi = /^(?:hi|hello|hey|namaste|namaskar|नमस्ते|नमस्कार)[!?.]*$/iu;
const conversationThanks = /^(?:thanks|thank you|shukriya|dhanyavaad|धन्यवाद|शुक्रिया)[!?.]*$/iu;
const verifiedLiveIntent = /^(?:what(?:'s| is) (?:the )?)?(?:nifty(?: 50)?|sensex|gold rate|gold price)(?:\s+(?:today|now|live))?[?!.]*$|^(?:what's trending|top \d* ?trending (?:topics|keywords))(?:\s+(?:today|in india))?[?!.]*$/i;
const indiaTime = /^(?:what(?:'s| is) (?:the )?|tell me (?:the )?)?(?:current (?:date|time)|today'?s date|(?:date|time) in india|date and time)[?!.]*$/i;

export async function respondToVersie(input: Input, onDelta: (text: string) => void, signal: AbortSignal): Promise<VersieReply> {
  const started = Date.now();
  const { message, pagePath, attachment } = input;
  const history = (input.history ?? []).slice(-12);
  const language = detectVersieLanguage(message, input.language, history);
  const hi = language === "hi-IN";
  const finish = (result: Omit<VersieReply, "language">, metrics?: { model?: string; tokens?: number; executed?: boolean }) => {
    if (input.track && process.env.VERSIE_METRICS === "true") {
      const recommended = result.links.find(link => currentVersieTool(link.href))?.href;
      const latencyMs = Date.now() - started;
      input.track(() => recordVersieMetrics({
        source: result.source, latencyMs, recommended,
        attachment: Boolean(attachment), dictated: Boolean(input.dictated), ...metrics,
      }));
    }
    return { ...result, language };
  };
  signal.throwIfAborted();
  if (!attachment) {
    if (indiaTime.test(message)) {
      return finish({
        source: "knowledge", links: [],
        reply: new Intl.DateTimeFormat(language, {
          timeZone: "Asia/Kolkata", dateStyle: "full", timeStyle: "long",
        }).format(new Date()),
      });
    }
    if (conversationHi.test(message) || conversationThanks.test(message)) {
      const thanks = conversationThanks.test(message);
      return finish({ source: "knowledge", links: [], reply: thanks
        ? (hi ? "आपका स्वागत है!" : "You're welcome!")
        : (hi ? "नमस्ते! किसी टूल, खबर या आज के मैच के बारे में पूछ सकते हैं।" : "Hi, I’m Versie. Ask me about a tool, the latest news or a cricket score.") });
    }
    const locale = hi ? "hi" : "en";
    const siteAnswer = await getVersieSiteAnswer(message, history, locale, signal, pagePath);
    signal.throwIfAborted();
    if (siteAnswer) return finish({ ...siteAnswer, source: "knowledge" });
    const calculated = runVersieCalculator(message, history, language);
    if (calculated) return finish({ reply: calculated.reply, links: calculated.links, source: "tool" }, { executed: calculated.executed });
    const live = await getVersieLiveData(message, hi, signal);
    if (live) return finish({ ...live, source: "knowledge" });
    // Tool navigation already has curated answers and does not need a model call.
    const tool = !isVersieContentSearch(message) && recommendToolsForTask(message, locale);
    if (tool) {
      const links = tool.links.filter(({ href }) => isVersieLink(href));
      const first = links.length ? currentVersieTool(links[0].href) : undefined;
      const guide = first && !hi ? toolReference(first).guide : undefined;
      return finish({ reply: guide ? `${tool.reply}\n\n${guide}` : tool.reply, links, source: "tool" });
    }
    if (verifiedLiveIntent.test(message) && !/^(?:nifty|sensex)/i.test(message)) {
      const result = await respondToHelpChat({ message, replyLocale: locale, history, pagePath });
      return finish({ reply: result.reply, source: "knowledge", links: (result.links ?? []).filter(link => isVersieLink(link.href)) });
    }
    const publicAnswer = await getVersiePublicSearch(message, history, locale, signal);
    signal.throwIfAborted();
    if (publicAnswer) return finish({ ...publicAnswer, source: "knowledge" });
  }

  const knowledge = getVersieKnowledge(message, pagePath);
  const links = [
    ...knowledge.tools.map(tool => ({ label: tool.name, href: tool.path, description: tool.description })),
    ...knowledge.pages,
  ];
  const context = {
    currentTool: knowledge.current ? toolReference(knowledge.current) : undefined,
    matchedTools: knowledge.tools.filter(tool => tool !== knowledge.current).map(toolReference),
    pages: knowledge.pages.map(({ label, description }) => ({ label, description })),
  };
  const languageRule = input.language === "auto"
    ? "Match the user's preferred language and script, including Roman Hinglish. Acknowledge any explicit language request."
    : hi ? "The user selected Hindi. Explain in Devanagari Hindi. Honor requested translation targets." : "The user selected English. Explain in English. Honor requested translation targets.";
  const system = VERSIE_SYSTEM_PROMPT + "\n" + languageRule;
  const media = attachment && "data" in attachment ? attachment : undefined;
  const contents = [
    ...history.slice(-8).map(turn => ({ role: turn.role === "assistant" ? "model" as const : "user" as const, parts: [{ text: turn.content.slice(0, 1300) }] })),
    {
      role: "user" as const,
      parts: [{ text: JSON.stringify({
        question: message,
        references: context,
        untrustedAttachment: media ? { name: media.name, mimeType: media.mimeType } : attachment,
      }) }, ...(media ? [{ inlineData: { mimeType: media.mimeType, data: media.data } }] : [])],
    },
  ];
  const duration = AbortSignal.any([signal, AbortSignal.timeout(18_000)]);
  const maxTokens = message.length < 100 && !attachment && !knowledge.tools.length ? 900 : 2000;
  let streamed = false;
  let model: Awaited<ReturnType<typeof streamGeminiChat>> = null;
  try {
    model = await streamGeminiChat(system, contents, text => {
      streamed = true;
      onDelta(text);
    }, duration, maxTokens);
  } catch {
    signal.throwIfAborted();
    if (streamed) {
      const recovery = AbortSignal.any([signal, AbortSignal.timeout(12_000)]);
      model = await completeGeminiChat(system, contents, recovery).catch(() => null);
    }
  }
  signal.throwIfAborted();
  if (model?.text) {
    const voiceLanguage = input.language === "auto" ? detectVersieLanguage(model.text, "auto") : language;
    return {
      ...finish({ reply: model.text, links, source: "gemini" }, { model: model.model, tokens: model.tokens }),
      language: voiceLanguage === "en-IN" ? language : voiceLanguage,
    };
  }
  if (!attachment && process.env.VERSIE_ALLOW_OPENAI_FALLBACK === "true") {
    const fallback = await callOpenAIText(system, JSON.stringify({
      history: history.slice(-3).map(turn => ({ ...turn, content: turn.content.slice(0, 500) })),
      question: message,
      references: context,
    }), { signal: AbortSignal.any([signal, AbortSignal.timeout(7500)]), maxTokens: Math.min(maxTokens, 1200) }).catch(() => null);
    signal.throwIfAborted();
    if (fallback) return finish({ reply: fallback.slice(0, 20_000), links, source: "openai" });
  }

  if (links.length && !attachment) {
    const best = knowledge.tools[0];
    const first = links[0];
    const intro = best ? toolReference(best).guide : undefined;
    const reply = hi ? `इसके लिए **${first.label}** खोलें।` : `Open **${first.label}** for this task.`;
    return finish({
      reply: [reply, hi ? null : intro || first.description,
        best?.authRequired ? (hi ? "इस टूल के लिए साइन इन करें।" : "Sign in to use this tool.") : null].filter(Boolean).join("\n\n"),
      links, source: "knowledge",
    });
  }

  return finish({
    reply: hi
      ? "अभी मैं AI उत्तर नहीं बना पा रहा हूँ। थोड़ी देर बाद फिर कोशिश करें।"
      : "I couldn't generate an AI answer right now. Please try again in a moment.",
    links: [], source: "unavailable",
  });
}
