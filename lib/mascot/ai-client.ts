import type { MascotEmotion, MascotGesture } from "./types";

export interface MascotAIReply {
  reply: string;
  emotion: MascotEmotion;
  gesture: MascotGesture;
  links: { label: string; href: string }[];
  voiceTicket?: string;
}

export function inferEmotionFromText(text: string): {
  emotion: MascotEmotion;
  gesture: MascotGesture;
} {
  const q = text.toLowerCase();
  if (/congrat|success|great|awesome|won|celebrate|बधाई|शानदार|बढ़िया/.test(q)) {
    return { emotion: "celebrating", gesture: "celebrate" };
  }
  if (/error|sorry|fail|wrong|problem|issue|माफ़|गलत|समस्या/.test(q)) {
    return { emotion: "worried", gesture: "scratchHead" };
  }
  if (/wow|amazing|surpris|incredible|वाह|कमाल/.test(q)) {
    return { emotion: "surprised", gesture: "thumbsUp" };
  }
  if (/nifty|sensex|gold|trending|top 5|live/.test(q)) {
    return { emotion: "excited", gesture: "point" };
  }
  if (/hello|hi|namaste|welcome|नमस्ते|स्वागत/.test(q)) {
    return { emotion: "happy", gesture: "waveHello" };
  }
  if (/bye|goodbye|alvida|अलविदा/.test(q)) {
    return { emotion: "happy", gesture: "waveGoodbye" };
  }
  return { emotion: "talking", gesture: "speakHands" };
}

export async function askMascotAI(
  message: string,
  history: { role: "user" | "assistant"; content: string }[] = [],
  pagePath = "/ai",
  replyLocale?: "en" | "hi",
  signal?: AbortSignal,
  voice = false,
): Promise<MascotAIReply> {
  const res = await fetch("/api/help/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message,
      history: history.slice(-8).map(({ role, content }) => ({ role, content: content.slice(0, 2000) })),
      pagePath,
      replyLocale,
      voice,
    }),
    signal,
  });
  if (!res.ok) {
    throw new Error(`AI request failed (${res.status})`);
  }
  const data = (await res.json()) as {
    reply?: string;
    links?: { label: string; href: string }[];
    voiceTicket?: string;
  };
  const reply = data.reply || "Here is what I found for you!";
  const inferred = inferEmotionFromText(reply);
  return {
    reply,
    emotion: inferred.emotion,
    gesture: inferred.gesture,
    links: data.links ?? [],
    voiceTicket: data.voiceTicket,
  };
}
