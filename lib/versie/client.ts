import { readStreamLines, type VersieAttachment, type VersieEvent, type VersieLanguage, type VersieMessage } from "./protocol";

export class VersieReplyError extends Error {
  constructor(public status: number) { super("Versie reply unavailable"); }
}

export async function streamVersieReply(
  input: { message: string; history: VersieMessage[]; pagePath: string; language: VersieLanguage; attachment?: VersieAttachment; dictated?: boolean },
  onDelta: (text: string) => void,
  signal: AbortSignal,
) {
  const response = await fetch("/api/help/chat", {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...input,
      versie: 2,
      replyLocale: input.language === "auto" ? undefined : input.language,
      voice: false,
      history: input.history.slice(-12).map(({ role, content }) => ({ role, content: content.slice(0, 2000) })),
    }),
  });
  if (!response.ok || !response.body) throw new VersieReplyError(response.status);
  for await (const line of readStreamLines(response.body)) {
    if (!line) continue;
    const event = JSON.parse(line) as VersieEvent;
    if (event.type === "delta") onDelta(event.text);
    if (event.type === "done") return event.result;
    if (event.type === "error") break;
  }
  throw new VersieReplyError(502);
}
